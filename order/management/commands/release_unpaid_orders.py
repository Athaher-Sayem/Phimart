from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from order.models import Order
from order.services import OrderService


class Command(BaseCommand):
    help = "Cancel online orders that were never paid, so their stock can be sold again."

    def add_arguments(self, parser):
        parser.add_argument("--hours", type=int, default=24)

    def handle(self, *args, hours, **options):
        limit = timezone.now() - timedelta(hours=hours)
        waiting = Order.objects.filter(
            payment_method=Order.ONLINE,
            status=Order.NOT_PAID,
            paid_at=None,
            created_at__lt=limit,
        )
        released = sum(OrderService.release_unpaid(order) for order in waiting)
        self.stdout.write(f"Released {released} unpaid orders")
