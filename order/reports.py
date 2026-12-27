from datetime import timedelta

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone

from order.models import Order, OrderItem
from product.models import Product

LOW_STOCK = 5


def sales_report(days):
    """Money received per day (UTC), what needs doing, and what sells."""
    today = timezone.now().date()
    first = today - timedelta(days=days - 1)
    sold = Order.objects.filter(paid_at__date__gte=first).exclude(status=Order.CANCLED)
    by_day = {
        row["day"]: row
        for row in sold.annotate(day=TruncDate("paid_at"))
        .values("day")
        .annotate(total=Sum("total_price"), orders=Count("id"))
    }
    daily = []
    for offset in range(days):
        day = first + timedelta(days=offset)
        row = by_day.get(day, {"total": 0, "orders": 0})
        daily.append({"day": day, "total": row["total"], "orders": row["orders"]})

    ready = Q(status=Order.READY_TO_SHIP)
    cash = Q(status=Order.NOT_PAID, payment_method=Order.CASH_ON_DELIVERY)
    risky = Q(status=Order.NOT_PAID, payment_method=Order.ONLINE, paid_at__isnull=False)
    refund = Q(status=Order.CANCLED, payment_method=Order.ONLINE, paid_at__isnull=False)
    todo = Order.objects.aggregate(
        to_confirm=Count("id", filter=cash | risky),
        to_ship=Count("id", filter=ready),
        to_refund=Count("id", filter=refund),
    )
    best = (
        OrderItem.objects.filter(order__in=sold)
        .values("product_id", "product__name")
        .annotate(sold=Sum("quantity"))
        .order_by("-sold", "product_id")[:5]
    )
    low = Product.objects.filter(stock__lte=LOW_STOCK).order_by("stock", "name")
    return {
        "total": sum(row["total"] for row in daily),
        "orders": sum(row["orders"] for row in daily),
        "daily": daily,
        **todo,
        "best_sellers": [
            {"id": row["product_id"], "name": row["product__name"], "sold": row["sold"]}
            for row in best
        ],
        "low_stock": list(low.values("id", "name", "stock")[:10]),
    }
