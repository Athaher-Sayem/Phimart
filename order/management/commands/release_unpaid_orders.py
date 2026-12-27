from django.core.management.base import BaseCommand

from order.services import OrderService


class Command(BaseCommand):
    help = "Cancel online orders that were never paid, so their stock can be sold again."

    def add_arguments(self, parser):
        parser.add_argument("--hours", type=int, default=24)

    def handle(self, *args, hours, **options):
        released = OrderService.release_all_unpaid(hours)
        self.stdout.write(f"Released {released} unpaid orders")
