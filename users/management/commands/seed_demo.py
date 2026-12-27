from django.core.management import call_command
from django.core.management.base import BaseCommand

from order.models import Coupon
from product.models import Product
from users.models import User

EMAIL = "demo@example.com"


class Command(BaseCommand):
    help = "Fill an empty shop with sample products, a coupon and a demo customer. Safe to repeat."

    def add_arguments(self, parser):
        parser.add_argument("--password", required=True, help="Password of the demo customer")

    def handle(self, *args, password, **options):
        if not Product.objects.exists():
            call_command("loaddata", "fixtures/product_data.json", verbosity=0)
        Coupon.objects.get_or_create(code="WELCOME10", defaults={"percent": 10})
        # A plain customer: anyone can sign in with it, so it must never be staff.
        user, _ = User.objects.get_or_create(
            email=EMAIL, defaults={"first_name": "Demo", "last_name": "Customer"}
        )
        user.set_password(password)
        user.is_staff = user.is_superuser = False
        user.save()
        self.stdout.write(f"Demo customer: {EMAIL}")
