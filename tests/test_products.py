import cloudinary
import pytest
from rest_framework.test import APIClient

from product.models import Product, ProductImage, Review
from tests.conftest import DELIVERY, client_for


@pytest.fixture
def image(product):
    return ProductImage.objects.create(product=product, image="image/upload/v1/sample.jpg")


def test_visitors_can_browse(product):
    client = APIClient()
    assert client.get("/api/v1/products/").data["count"] == 1
    assert client.get(f"/api/v1/products/{product.id}/").status_code == 200
    assert client.get("/api/v1/categories/").data[0]["product_count"] == 1


@pytest.mark.parametrize("who, status", [(None, 401), ("alice", 403)])
def test_only_staff_can_change_product_images(who, status, image, product, request):
    client = client_for(request.getfixturevalue(who)) if who else APIClient()
    assert client.delete(f"/api/v1/products/{product.id}/images/{image.id}/").status_code == status
    assert ProductImage.objects.count() == 1


def test_images_are_returned_as_full_urls(image, product):
    cloudinary.config(cloud_name="demo-cloud")
    url = APIClient().get(f"/api/v1/products/{product.id}/").data["images"][0]["image"]
    assert url == "https://res.cloudinary.com/demo-cloud/image/upload/v1/sample.jpg"


def test_customer_cannot_change_products(alice, product):
    url = f"/api/v1/products/{product.id}/"
    assert client_for(alice).patch(url, {"price": "1"}).status_code == 403


def test_well_stocked_product_is_not_deleted(staff, product):
    Product.objects.update(stock=11)
    assert client_for(staff).delete(f"/api/v1/products/{product.id}/").status_code == 409


def test_product_with_orders_is_not_deleted(staff, alice, alice_cart, product):
    data = {"cart_id": str(alice_cart.id), **DELIVERY}
    client_for(alice).post("/api/v1/orders/", data, format="json")
    assert client_for(staff).delete(f"/api/v1/products/{product.id}/").status_code == 409
    assert Product.objects.filter(pk=product.pk).exists()


def test_staff_edit_keeps_review_author(staff, alice, product):
    review = Review.objects.create(product=product, user=alice, ratings=1, comment="bad words")
    url = f"/api/v1/products/{product.id}/reviews/{review.id}/"
    assert client_for(staff).patch(url, {"comment": "edited"}).status_code == 200
    review.refresh_from_db()
    assert (review.user, review.comment) == (alice, "edited")


def test_api_docs_render(db):
    assert APIClient().get("/swagger/?format=openapi").status_code == 200
