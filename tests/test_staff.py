from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from order.models import Order, OrderItem
from product.models import Category

from .conftest import client_for

REPORT = "/api/v1/reports/sales/"


def sale(user, product, days_ago=0, **fields):
    paid_at = timezone.now() - timedelta(days=days_ago)
    fields = {"status": Order.DELIVERED, "paid_at": paid_at, **fields}
    order = Order.objects.create(user=user, total_price="25.00", **fields)
    OrderItem.objects.create(
        order=order, product=product, quantity=2, price="12.50", total_price="25.00"
    )
    return order


def test_report_counts_money_received_in_the_period(alice, staff, product):
    sale(alice, product)
    sale(alice, product, days_ago=6)
    sale(alice, product, days_ago=7)  # before the period
    sale(alice, product, status=Order.CANCLED, payment_method=Order.ONLINE)  # refund due
    sale(alice, product, status=Order.NOT_PAID, paid_at=None)  # cash order to confirm
    sale(alice, product, status=Order.READY_TO_SHIP, paid_at=None)
    sale(alice, product, status=Order.NOT_PAID, payment_method=Order.ONLINE, paid_at=None)

    report = client_for(staff).get(REPORT, {"days": 7}).data
    assert (report["total"], report["orders"]) == (Decimal("50.00"), 2)
    assert [day["orders"] for day in report["daily"]] == [1, 0, 0, 0, 0, 0, 1]
    assert (report["to_confirm"], report["to_ship"], report["to_refund"]) == (1, 1, 1)
    assert report["best_sellers"] == [{"id": product.id, "name": "Notebook", "sold": 4}]
    assert report["low_stock"] == [{"id": product.id, "name": "Notebook", "stock": 5}]


def test_report_is_for_staff_only(alice):
    assert client_for(alice).get(REPORT).status_code == 403


@pytest.mark.parametrize("days", ["0", "abc", "100000"])
def test_report_rejects_other_periods(staff, days):
    assert client_for(staff).get(REPORT, {"days": days}).status_code == 400


def test_category_with_products_is_not_deleted(staff, product):
    client = client_for(staff)
    assert client.delete(f"/api/v1/categories/{product.category_id}/").status_code == 409
    empty = Category.objects.create(name="Empty")
    assert client.delete(f"/api/v1/categories/{empty.id}/").status_code == 204


def test_staff_can_edit_a_product(staff, product):
    url = f"/api/v1/products/{product.id}/"
    assert client_for(staff).patch(url, {"price": "9.00"}).status_code == 200
    product.refresh_from_db()
    assert (product.price, product.stock) == (Decimal("9.00"), 5)
