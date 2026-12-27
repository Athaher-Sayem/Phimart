from datetime import timedelta

import pytest
import requests
from django.core.management import call_command
from django.utils import timezone
from rest_framework.test import APIClient

from order.models import Order, Payment

from .conftest import DELIVERY, client_for


@pytest.fixture(autouse=True)
def store(settings):
    settings.SSLCOMMERZ_STORE_ID = "test-store"
    settings.SSLCOMMERZ_STORE_PASSWORD = "test-password"
    settings.FRONTEND_URL = "https://shop.example"


class Gateway:
    """Stands in for SSLCommerz. `answer` overrides what the validation server says."""

    def __init__(self):
        self.sent = None
        self.answer = {}
        self.down = False

    def request(self, method, url, timeout, params=None, data=None):
        if self.down:
            raise requests.ConnectionError(f"{url} store_passwd=test-password")
        response = requests.Response()
        response.status_code = 200
        if method == "POST":
            self.sent = data
            body = {"status": "SUCCESS", "GatewayPageURL": "https://pay.example/session"}
        else:
            body = {
                "status": "VALID",
                "tran_id": str(self.sent["tran_id"]),
                "currency_type": self.sent["currency"],
                "currency_amount": str(self.sent["total_amount"]),
                "bank_tran_id": "bank-1",
                "risk_level": "0",
                **self.answer,
            }
        response.json = lambda: body
        return response


@pytest.fixture
def gateway(monkeypatch):
    fake = Gateway()
    monkeypatch.setattr(requests, "request", fake.request)
    return fake


@pytest.fixture
def order(alice, alice_cart):
    data = {"cart_id": alice_cart.id, "payment_method": "Online", **DELIVERY}
    response = client_for(alice).post("/api/v1/orders/", data)
    assert response.status_code == 201, response.data
    return Order.objects.get(pk=response.data["id"])


def pay(user, order):
    return client_for(user).post(f"/api/v1/orders/{order.id}/pay/")


def notify(path="ipn", **data):
    return APIClient().post(f"/api/v1/payments/{path}/", data or {"val_id": "v-1"})


def test_paying_marks_the_order_ready_to_ship(alice, order, gateway):
    assert pay(alice, order).data == {"url": "https://pay.example/session"}
    assert str(gateway.sent["total_amount"]) == "25.00"
    assert notify().data == {"confirmed": True}
    order.refresh_from_db()
    assert order.status == Order.READY_TO_SHIP
    assert order.paid_at


def test_repeated_notifications_change_nothing(alice, order, gateway):
    pay(alice, order)
    notify()
    order.refresh_from_db()
    paid_at = order.paid_at
    Order.objects.filter(pk=order.pk).update(status=Order.SHIPPED)
    assert notify("return").status_code == 303
    order.refresh_from_db()
    assert (order.status, order.paid_at) == (Order.SHIPPED, paid_at)


@pytest.mark.parametrize(
    "answer",
    [
        {"status": "INVALID_TRANSACTION"},
        {"status": "FAILED"},
        {"currency_amount": "1.00"},
        {"currency_amount": None},
        {"currency_type": "BDT"},
        {"tran_id": "not-a-payment"},
        {"tran_id": "00000000-0000-4000-8000-000000000000"},
    ],
)
def test_order_stays_unpaid_unless_the_gateway_confirms_it_exactly(alice, order, gateway, answer):
    pay(alice, order)
    gateway.answer = answer
    assert notify().data == {"confirmed": False}
    order.refresh_from_db()
    assert (order.status, order.paid_at) == (Order.NOT_PAID, None)


def test_claims_in_the_request_are_ignored(alice, order, gateway):
    pay(alice, order)
    assert notify(status="VALID", tran_id=gateway.sent["tran_id"]).data == {"confirmed": False}
    order.refresh_from_db()
    assert order.paid_at is None


def test_risky_payment_waits_for_staff(alice, staff, order, gateway):
    pay(alice, order)
    gateway.answer = {"risk_level": "1"}
    notify()
    order.refresh_from_db()
    assert order.status == Order.NOT_PAID
    assert order.paid_at
    url = f"/api/v1/orders/{order.id}/update_status/"
    assert client_for(staff).patch(url, {"status": "Ready To Ship"}).status_code == 200


def test_return_page_sends_the_customer_back_to_the_shop(alice, order, gateway):
    pay(alice, order)
    orders = "https://shop.example/dashboard/orders?payment="
    assert notify("return", status="FAILED").url == orders + "unpaid"
    gateway.down = True
    assert notify("return").url == orders + "checking"
    gateway.down = False
    assert notify("return").url == orders + "paid"


def test_gateway_failure_is_reported_without_leaking_the_password(alice, order, gateway, caplog):
    gateway.down = True
    response = pay(alice, order)
    assert response.status_code == 503
    assert "test-password" not in caplog.text + str(response.data)


def test_only_the_buyer_can_pay_and_only_once(alice, bob, staff, order, gateway):
    assert pay(bob, order).status_code == 404
    assert pay(staff, order).status_code == 404
    pay(alice, order)
    notify()
    assert pay(alice, order).status_code == 400


def test_staff_cannot_ship_an_unpaid_online_order(staff, order):
    url = f"/api/v1/orders/{order.id}/update_status/"
    assert client_for(staff).patch(url, {"status": "Ready To Ship"}).status_code == 400


def test_customer_cannot_cancel_a_paid_order(alice, order, gateway):
    pay(alice, order)
    notify()
    response = client_for(alice).post(f"/api/v1/orders/{order.id}/cancel/")
    assert response.status_code == 400


def test_payment_after_cancelling_is_recorded_for_a_refund(alice, order, gateway):
    pay(alice, order)
    client_for(alice).post(f"/api/v1/orders/{order.id}/cancel/")
    notify()
    order.refresh_from_db()
    assert order.status == Order.CANCLED
    assert order.paid_at


def test_orders_with_payments_cannot_be_deleted(alice, staff, order, gateway):
    pay(alice, order)
    assert client_for(staff).delete(f"/api/v1/orders/{order.id}/").status_code == 400
    assert Payment.objects.count() == 1


def test_abandoned_online_orders_give_their_stock_back(order, product):
    call_command("release_unpaid_orders")
    product.refresh_from_db()
    assert product.stock == 3
    Order.objects.update(created_at=timezone.now() - timedelta(hours=25))
    call_command("release_unpaid_orders")
    product.refresh_from_db()
    order.refresh_from_db()
    assert (product.stock, order.status) == (5, Order.CANCLED)


def test_online_payment_is_refused_until_it_is_set_up(alice, alice_cart, settings):
    settings.SSLCOMMERZ_STORE_ID = ""
    assert APIClient().get("/api/v1/payments/options/").data == {"online": False}
    data = {"cart_id": alice_cart.id, "payment_method": "Online", **DELIVERY}
    assert client_for(alice).post("/api/v1/orders/", data).status_code == 400


def test_cash_order_is_paid_on_delivery(alice, staff, alice_cart):
    data = {"cart_id": alice_cart.id, **DELIVERY}
    order_id = client_for(alice).post("/api/v1/orders/", data).data["id"]
    for step in ("Ready To Ship", "Shipped", "Delivered"):
        assert Order.objects.get(pk=order_id).paid_at is None
        url = f"/api/v1/orders/{order_id}/update_status/"
        assert client_for(staff).patch(url, {"status": step}).status_code == 200
    assert Order.objects.get(pk=order_id).paid_at


@pytest.mark.parametrize("missing", ["shipping_address", "phone_number"])
def test_delivery_details_are_required(alice, alice_cart, missing):
    data = {"cart_id": alice_cart.id, **DELIVERY, missing: ""}
    assert client_for(alice).post("/api/v1/orders/", data).status_code == 400
