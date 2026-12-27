import pytest
from rest_framework.test import APIClient

from order.models import Order, OrderItem
from product.models import Review

from .conftest import client_for


@pytest.fixture
def url(product):
    return f"/api/v1/products/{product.id}/reviews/"


@pytest.fixture
def delivered(alice, product):
    order = Order.objects.create(user=alice, total_price="12.50", status=Order.DELIVERED)
    OrderItem.objects.create(
        order=order, product=product, quantity=1, price="12.50", total_price="12.50"
    )
    return order


GOOD = {"ratings": 4, "comment": "Nice paper"}


def test_buyer_reviews_once_and_the_product_shows_the_rating(alice, delivered, url, product):
    client = client_for(alice)
    assert client.get(f"{url}allowed/").data == {"allowed": True}
    assert client.post(url, GOOD).status_code == 201
    assert client.post(url, GOOD).status_code == 403
    assert client.get(f"{url}allowed/").data == {"allowed": False}
    data = APIClient().get(f"/api/v1/products/{product.id}/").data
    assert (data["rating"], data["review_count"]) == (4.0, 1)


@pytest.mark.parametrize("status", [Order.NOT_PAID, Order.SHIPPED, Order.CANCLED])
def test_no_review_before_delivery(alice, delivered, url, status):
    Order.objects.update(status=status)
    assert client_for(alice).post(url, GOOD).status_code == 403
    assert Review.objects.count() == 0


def test_someone_elses_order_does_not_count(bob, delivered, url):
    assert client_for(bob).post(url, GOOD).status_code == 403
    assert APIClient().post(url, GOOD).status_code == 401


def test_wishlist_is_private_and_has_no_duplicates(alice, bob, product):
    item = f"/api/v1/wishlist/{product.id}/"
    client = client_for(alice)
    assert client.put(item).status_code == 204
    assert client.put(item).status_code == 204
    assert [row["id"] for row in client.get("/api/v1/wishlist/").data] == [product.id]
    client_for(bob).delete(item)
    assert client_for(bob).get("/api/v1/wishlist/").data == []
    assert len(client.get("/api/v1/wishlist/").data) == 1
    client.delete(item)
    assert client.get("/api/v1/wishlist/").data == []
    assert client.put("/api/v1/wishlist/999999/").status_code == 404
