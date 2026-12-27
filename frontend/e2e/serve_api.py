"""Run the API for browser tests on a fresh, seeded, throwaway SQLite database."""

import os
import sys
import tempfile
import warnings
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
os.chdir(ROOT)
warnings.filterwarnings("ignore", message=".*received a naive datetime.*")

database = Path(tempfile.mkdtemp(prefix="phimart-e2e-")) / "db.sqlite3"
os.environ.update(
    DJANGO_SETTINGS_MODULE="phimart.settings",
    SECRET_KEY="browser-tests-only-key-that-is-long-enough-for-hs256-signing",
    DEBUG="True",
    DATABASE_URL=f"sqlite:///{database.as_posix()}",
    CORS_ALLOWED_ORIGINS="http://127.0.0.1:4173",
    FRONTEND_DOMAIN="127.0.0.1:4173",
    SSLCOMMERZ_URL="http://127.0.0.1:8011",
    SSLCOMMERZ_STORE_ID="browser-tests",
    SSLCOMMERZ_STORE_PASSWORD="browser-tests",
)

import django  # noqa: E402

django.setup()

from django.core.management import call_command  # noqa: E402
from fake_gateway import serve_in_background  # noqa: E402

from order.models import Coupon  # noqa: E402
from users.models import User  # noqa: E402

call_command("migrate", verbosity=0)
call_command("loaddata", "fixtures/product_data.json", verbosity=0)
User.objects.create_user(
    email="staff@example.com", password="staff-Pass-2741", first_name="Staff", is_staff=True
)
Coupon.objects.create(code="WELCOME10", percent=10)
serve_in_background(8011)
call_command("runserver", "127.0.0.1:8010", use_reloader=False)
