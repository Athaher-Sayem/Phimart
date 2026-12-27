from datetime import timedelta

import pytest
from django.core.management import call_command
from django.utils import timezone
from rest_framework.test import APIClient

from order.models import Order
from product.models import Product
from users.models import User

CRON = "/api/v1/cron/release-unpaid-orders/"


def call_cron(token):
    return APIClient().get(CRON, HTTP_AUTHORIZATION=f"Bearer {token}")


def test_daily_job_releases_old_unpaid_orders(alice, settings):
    settings.CRON_SECRET = "a-long-secret"
    Order.objects.create(user=alice, total_price=1, payment_method=Order.ONLINE)
    Order.objects.update(created_at=timezone.now() - timedelta(hours=25))
    assert call_cron("a-long-secret").data == {"released": 1}


@pytest.mark.parametrize("secret, token", [("a-long-secret", "wrong"), ("", "")])
def test_daily_job_needs_its_secret(db, settings, secret, token):
    settings.CRON_SECRET = secret
    assert call_cron(token).status_code == 403


@pytest.mark.filterwarnings("ignore:.*naive datetime")
def test_demo_seed_is_repeatable_and_never_makes_staff(db):
    call_command("seed_demo", password="first-Pass-1")
    User.objects.update(is_staff=True)
    call_command("seed_demo", password="second-Pass-2")
    user = User.objects.get()
    assert user.check_password("second-Pass-2")
    assert not user.is_staff
    assert Product.objects.count() == 40
