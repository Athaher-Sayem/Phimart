import pytest

from order.models import Cart, CartItem, Order
from tests.conftest import DELIVERY, client_for

ORDERS = "/api/v1/orders/"


def place_order(user, cart):
    return client_for(user).post(ORDERS, {"cart_id": str(cart.id), **DELIVERY}, format="json")


@pytest.fixture
def order(alice, alice_cart):
    response = place_order(alice, alice_cart)
    assert response.status_code == 201
    return Order.objects.get()


def test_checkout_creates_order_and_reduces_stock(alice, alice_cart, product):
    response = place_order(alice, alice_cart)
    assert response.status_code == 201
    assert response.data["total_price"] == 25
    assert response.data["items"][0]["price"] == 12.5
    product.refresh_from_db()
    assert product.stock == 3
    assert not Cart.objects.filter(pk=alice_cart.pk).exists()


def test_checkout_rejects_more_than_stock(alice, alice_cart, product):
    CartItem.objects.update(quantity=6)
    assert place_order(alice, alice_cart).status_code == 400
    product.refresh_from_db()
    assert product.stock == 5
    assert Order.objects.count() == 0
    assert Cart.objects.filter(pk=alice_cart.pk).exists()


def test_cannot_check_out_another_users_cart(bob, alice_cart):
    assert place_order(bob, alice_cart).status_code == 400
    assert Order.objects.count() == 0


def test_same_cart_cannot_be_ordered_twice(alice, alice_cart):
    assert place_order(alice, alice_cart).status_code == 201
    assert place_order(alice, alice_cart).status_code == 400
    assert Order.objects.count() == 1


@pytest.mark.parametrize("change", [{"status": "Delivered"}, {"total_price": "0.01"}])
def test_customer_cannot_edit_order(alice, order, change):
    response = client_for(alice).patch(f"{ORDERS}{order.id}/", change, format="json")
    assert response.status_code == 405
    order.refresh_from_db()
    assert order.status == Order.NOT_PAID
    assert order.total_price == 25


def test_cancel_restores_stock_once(alice, order, product):
    client = client_for(alice)
    assert client.post(f"{ORDERS}{order.id}/cancel/").status_code == 200
    assert client.post(f"{ORDERS}{order.id}/cancel/").status_code == 400
    product.refresh_from_db()
    assert product.stock == 5


def test_customer_cannot_cancel_shipped_order(alice, order):
    Order.objects.update(status=Order.SHIPPED)
    assert client_for(alice).post(f"{ORDERS}{order.id}/cancel/").status_code == 400


def test_other_customer_cannot_see_or_cancel_order(bob, order):
    client = client_for(bob)
    assert client.get(f"{ORDERS}{order.id}/").status_code == 404
    assert client.post(f"{ORDERS}{order.id}/cancel/").status_code == 404


def test_only_staff_can_update_status(alice, order):
    response = client_for(alice).patch(
        f"{ORDERS}{order.id}/update_status/", {"status": "Shipped"}, format="json"
    )
    assert response.status_code == 403


def test_staff_moves_order_forward_but_not_back(staff, order):
    client = client_for(staff)
    url = f"{ORDERS}{order.id}/update_status/"
    for status in ["Ready To Ship", "Shipped", "Delivered"]:
        response = client.patch(url, {"status": status}, format="json")
        assert response.status_code == 200
        assert response.data["status"] == status
    assert client.patch(url, {"status": "Not Paid"}, format="json").status_code == 400
    assert client.patch(url, {}, format="json").status_code == 400


def test_staff_cancel_through_status_restores_stock(staff, order, product):
    url = f"{ORDERS}{order.id}/update_status/"
    assert client_for(staff).patch(url, {"status": "Canceled"}, format="json").status_code == 200
    product.refresh_from_db()
    assert product.stock == 5
