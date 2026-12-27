import pytest
from rest_framework.test import APIClient

from order.models import Cart, CartItem
from product.models import Category, Product
from users.models import User

DELIVERY = {"shipping_address": "12 Lake Road, Dhaka", "phone_number": "+8801700000000"}


@pytest.fixture(autouse=True)
def fast_passwords(settings):
    settings.PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]


def make_user(email, **extra):
    return User.objects.create_user(email=email, password="a-Strong-pass-91", **extra)


def client_for(user):
    client = APIClient()
    client.force_authenticate(user)
    return client


@pytest.fixture
def alice(db):
    return make_user("alice@example.com")


@pytest.fixture
def bob(db):
    return make_user("bob@example.com")


@pytest.fixture
def staff(db):
    return make_user("staff@example.com", is_staff=True)


@pytest.fixture
def product(db):
    category = Category.objects.create(name="Books")
    return Product.objects.create(
        name="Notebook", description="Ruled", price="12.50", stock=5, category=category
    )


@pytest.fixture
def alice_cart(alice, product):
    cart = Cart.objects.create(user=alice)
    CartItem.objects.create(cart=cart, product=product, quantity=2)
    return cart
