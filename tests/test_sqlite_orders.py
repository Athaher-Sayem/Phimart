"""SQLite serves the local start and the browser tests, where orders also arrive together."""

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SCRIPT = """
import threading
import django
django.setup()
from django.core.management import call_command
from django.db import connection
from order.models import Cart, CartItem, Order
from order.services import OrderService
from product.models import Category, Product
from users.models import User

call_command("migrate", verbosity=0)
category = Category.objects.create(name="Books")
product = Product.objects.create(
    name="Atlas", description="Maps", price=10, stock=100, category=category
)
users = [User.objects.create(email=f"u{i}@example.com") for i in range(8)]

def buy(user):
    for _ in range(10):
        cart = Cart.objects.create(user=user)
        CartItem.objects.create(cart=cart, product=product, quantity=1)
        OrderService.create_order(user.pk, cart.pk)
    connection.close()

threads = [threading.Thread(target=buy, args=(user,)) for user in users]
[thread.start() for thread in threads]
[thread.join() for thread in threads]
product.refresh_from_db()
print(Order.objects.count(), product.stock)
"""


def test_simultaneous_orders_wait_for_each_other(tmp_path):
    env = {
        **os.environ,
        "DJANGO_SETTINGS_MODULE": "phimart.settings",
        "SECRET_KEY": "tests-only-key-that-is-long-enough-for-hs256-signing",
        "DATABASE_URL": f"sqlite:///{(tmp_path / 'db.sqlite3').as_posix()}",
    }
    result = subprocess.run(
        [sys.executable, "-c", SCRIPT],
        cwd=ROOT, env=env, capture_output=True, text=True, timeout=120,
    )
    assert "database is locked" not in result.stderr
    assert result.stdout.split() == ["80", "20"], result.stderr[-2000:]
