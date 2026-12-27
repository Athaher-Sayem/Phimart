from decimal import Decimal

import cloudinary
from django.contrib.auth import get_user_model
from rest_framework import serializers

from product.models import Category, Product, ProductImage, Review


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(
        read_only=True, help_text="Return the number product in this category"
    )

    class Meta:
        model = Category
        fields = ["id", "name", "description", "product_count"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image"]

    def to_representation(self, instance):
        # Clients need a full URL, not the stored Cloudinary public id.
        url = instance.image.url if cloudinary.config().cloud_name else None
        return {**super().to_representation(instance), "image": url}


class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    rating = serializers.FloatField(read_only=True, default=None)
    review_count = serializers.IntegerField(read_only=True, default=0)
    price_with_tax = serializers.SerializerMethodField(method_name="calculate_tax")

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "price",
            "stock",
            "category",
            "price_with_tax",
            "images",
            "rating",
            "review_count",
        ]

    def calculate_tax(self, product):
        return round(product.price * Decimal("1.1"), 2)

    def validate_price(self, price):
        if price < 0:
            raise serializers.ValidationError("Price could not be negative")
        return price


class SimpleUserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = get_user_model()
        fields = ["id", "name"]


class ReviewSerializer(serializers.ModelSerializer):
    user = SimpleUserSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ["id", "user", "product", "ratings", "comment", "created_at"]
        read_only_fields = ["product"]
