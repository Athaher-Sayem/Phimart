from datetime import timedelta
from decimal import Decimal

import pytest
from django.core.cache import cache
from django.utils import timezone

from order.models import Cart, CartItem, Coupon, Order

from .conftest import DELIVERY, client_for


@pytest.fixture(autouse=True)
def fresh_throttle():
    cache.clear()


@pytest.fixture
def coupon(db):
    return Coupon.objects.create(code="save15", percent=15)


def order_with(user, cart, code="SAVE15"):
    data = {"cart_id": cart.id, "coupon_code": code, **DELIVERY}
    return client_for(user).post("/api/v1/orders/", data)


def refill(user, product):
    cart, _ = Cart.objects.get_or_create(user=user)
    CartItem.objects.create(cart=cart, product=product, quantity=1)
    return cart


def test_check_and_order_agree_on_the_discount(alice, alice_cart, coupon):
    check = client_for(alice).post("/api/v1/coupons/check/", {"code": " Save15 "})
    assert check.data == {
        "code": "SAVE15",
        "discount": Decimal("3.75"),
        "total": Decimal("21.25"),
    }
    data = order_with(alice, alice_cart).data
    assert (data["discount"], data["total_price"]) == (Decimal("3.75"), Decimal("21.25"))


@pytest.mark.parametrize(
    "change",
    [
        {"is_active": False},
        {"expires_at": timezone.now() - timedelta(minutes=1)},
        {"minimum_total": "25.01"},
        {"max_uses": 0},
        {"code": "OTHER"},
    ],
)
def test_unusable_coupon_stops_the_order_and_keeps_stock(
    alice, alice_cart, product, coupon, change
):
    Coupon.objects.update(**change)
    assert order_with(alice, alice_cart).status_code == 400
    product.refresh_from_db()
    assert (product.stock, Order.objects.count()) == (5, 0)


def test_one_use_per_customer_until_the_order_is_cancelled(alice, alice_cart, product, coupon):
    first = order_with(alice, alice_cart).data["id"]
    cart = refill(alice, product)
    assert order_with(alice, cart).status_code == 400
    client_for(alice).post(f"/api/v1/orders/{first}/cancel/")
    assert order_with(alice, cart).status_code == 201


def test_use_limit_counts_all_customers(alice, bob, alice_cart, product, coupon):
    Coupon.objects.update(max_uses=1)
    assert order_with(alice, alice_cart).status_code == 201
    assert order_with(bob, refill(bob, product)).status_code == 400


def test_guessing_codes_is_slowed_down(alice, alice_cart):
    client = client_for(alice)
    url = "/api/v1/coupons/check/"
    codes = [client.post(url, {"code": f"X{n}"}).status_code for n in range(21)]
    assert codes[0] == 400
    assert codes[-1] == 429
