from rest_framework.test import APIClient

from order.models import Cart, CartItem
from tests.conftest import client_for


def items_url(cart):
    return f"/api/v1/carts/{cart.id}/items/"


def test_creating_a_cart_twice_returns_the_same_cart(alice):
    client = client_for(alice)
    first, second = client.post("/api/v1/carts/"), client.post("/api/v1/carts/")
    assert (first.status_code, second.status_code) == (201, 200)
    assert first.data["id"] == second.data["id"]


def test_cart_items_require_login(alice_cart):
    assert APIClient().get(items_url(alice_cart)).status_code == 401


def test_cannot_read_or_change_another_users_cart(bob, alice_cart, product):
    client, item = client_for(bob), alice_cart.items.get()
    detail = f"{items_url(alice_cart)}{item.id}/"
    assert client.get(items_url(alice_cart)).status_code == 404
    assert (
        client.post(items_url(alice_cart), {"product_id": product.id, "quantity": 1}).status_code
        == 404
    )
    assert client.patch(detail, {"quantity": 1}).status_code == 404
    assert client.delete(detail).status_code == 404
    item.refresh_from_db()
    assert item.quantity == 2


def test_adding_same_product_merges_quantity(alice, alice_cart, product):
    response = client_for(alice).post(
        items_url(alice_cart), {"product_id": product.id, "quantity": 1}
    )
    assert response.status_code == 201
    assert response.data["quantity"] == 3
    assert response.data["id"] == CartItem.objects.get().id


def test_cart_cannot_exceed_stock(alice, alice_cart, product):
    client, item = client_for(alice), alice_cart.items.get()
    assert (
        client.post(items_url(alice_cart), {"product_id": product.id, "quantity": 4}).status_code
        == 400
    )
    assert client.patch(f"{items_url(alice_cart)}{item.id}/", {"quantity": 6}).status_code == 400
    assert client.patch(f"{items_url(alice_cart)}{item.id}/", {"quantity": 0}).status_code == 400
    item.refresh_from_db()
    assert item.quantity == 2


def test_owner_can_update_and_remove_item(alice, alice_cart):
    client, item = client_for(alice), alice_cart.items.get()
    assert client.patch(f"{items_url(alice_cart)}{item.id}/", {"quantity": 5}).status_code == 200
    assert client.delete(f"{items_url(alice_cart)}{item.id}/").status_code == 204
    assert Cart.objects.get().items.count() == 0
