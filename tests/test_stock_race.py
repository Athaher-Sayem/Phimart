"""Needs a database with real row locks, so it runs on PostgreSQL only."""

from threading import Barrier, Thread

import pytest
from django.db import connection, connections

from order.models import Cart, CartItem, Order
from product.models import Product
from tests.conftest import DELIVERY, client_for, make_user


@pytest.mark.django_db(transaction=True)
@pytest.mark.skipif(connection.vendor != "postgresql", reason="needs PostgreSQL row locks")
def test_two_buyers_racing_for_the_last_item_make_one_order(product):
    Product.objects.update(stock=1)
    carts = []
    for name in ["one", "two"]:
        user = make_user(f"{name}@example.com")
        cart = Cart.objects.create(user=user)
        CartItem.objects.create(cart=cart, product=product, quantity=1)
        carts.append((user, cart))

    barrier, codes = Barrier(2), []

    def buy(user, cart):
        try:
            barrier.wait()
            body = {"cart_id": str(cart.id), **DELIVERY}
            codes.append(client_for(user).post("/api/v1/orders/", body, format="json").status_code)
        finally:
            connections.close_all()

    threads = [Thread(target=buy, args=pair) for pair in carts]
    [thread.start() for thread in threads]
    [thread.join() for thread in threads]

    product.refresh_from_db()
    assert sorted(codes) == [201, 400]
    assert product.stock == 0
    assert Order.objects.count() == 1
