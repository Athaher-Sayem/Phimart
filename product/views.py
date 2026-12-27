from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Avg, Count, ProtectedError
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from api.permissions import IsAdminOrReadOnly
from order.models import Order, OrderItem
from product.filters import ProductFilter
from product.models import Category, Product, ProductImage, Review, WishlistItem
from product.paginations import DefaultPagiantion
from product.permissions import IsReviewAuthorOrReadOnly
from product.serializers import (
    CategorySerializer,
    ProductImageSerializer,
    ProductSerializer,
    ReviewSerializer,
)


class ProductViewSet(ModelViewSet):
    """
    API endpoint for managing products in the e-commerce store
    - Allows authenticated admin to create, update, and delete products
    - Allows users to browse and filter product
    - Support searching by name, description, and category
    - Support ordering by price and updated_at
    """

    queryset = Product.objects.prefetch_related("images")
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = DefaultPagiantion
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ["name", "description", "category__name"]
    ordering_fields = ["price", "updated_at", "stock"]

    @transaction.atomic
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)

    def get_queryset(self):
        # An edit saves every field, so it must not race with a checkout taking stock.
        if self.action in ("update", "partial_update"):
            return super().get_queryset().select_for_update()
        return super().get_queryset().annotate(
            rating=Avg("review__ratings"), review_count=Count("review")
        )

    def destroy(self, request, *args, **kwargs):
        product = self.get_object()
        if product.stock > 10:
            detail = "Products with more than 10 in stock cannot be deleted"
            return Response({"detail": detail}, status=status.HTTP_409_CONFLICT)
        try:
            product.delete()
        except ProtectedError:
            detail = "This product is part of existing orders and cannot be deleted"
            return Response({"detail": detail}, status=status.HTTP_409_CONFLICT)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @swagger_auto_schema(operation_summary="Retrieve a list of products")
    def list(self, request, *args, **kwargs):
        """Retrieve all the products"""
        return super().list(request, *args, **kwargs)

    @swagger_auto_schema(
        operation_summary="Create a product by admin",
        operation_description="This allows an admin to create a product",
        request_body=ProductSerializer,
        responses={201: ProductSerializer, 400: "Bad Request"},
    )
    def create(self, request, *args, **kwargs):
        """Only authenticated admin can create product"""
        return super().create(request, *args, **kwargs)


class CategoryViewSet(ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    queryset = Category.objects.annotate(product_count=Count("products")).order_by("id")
    serializer_class = CategorySerializer

    def destroy(self, request, *args, **kwargs):
        if self.get_object().products.exists():
            detail = "Move or delete the products in this category first"
            return Response({"detail": detail}, status=status.HTTP_409_CONFLICT)
        return super().destroy(request, *args, **kwargs)


class ProductChildViewSet(ModelViewSet):
    """Shared by everything nested under /products/{product_pk}/."""

    def get_queryset(self):
        return super().get_queryset().filter(product_id=self.kwargs.get("product_pk"))

    def get_product(self):
        return get_object_or_404(Product, pk=self.kwargs["product_pk"])


class ReviewViewSet(ProductChildViewSet):
    queryset = Review.objects.select_related("user").order_by("-id")
    serializer_class = ReviewSerializer
    permission_classes = [IsReviewAuthorOrReadOnly]

    def _may_review(self):
        """Only people who received the product can review it, once."""
        user, product_id = self.request.user, self.kwargs["product_pk"]
        received = OrderItem.objects.filter(
            order__user=user, order__status=Order.DELIVERED, product_id=product_id
        )
        reviewed = Review.objects.filter(user=user, product_id=product_id)
        return received.exists() and not reviewed.exists()

    @transaction.atomic
    def perform_create(self, serializer):
        product = self.get_product()
        # Two quick clicks must not make two reviews.
        get_user_model().objects.select_for_update().get(pk=self.request.user.pk)
        if not self._may_review():
            detail = "You can review a product once, after it has been delivered to you"
            raise PermissionDenied(detail)
        serializer.save(user=self.request.user, product=product)

    @action(detail=False, permission_classes=[IsAuthenticated])
    def allowed(self, request, **kwargs):
        return Response({"allowed": self._may_review()})


class ProductImageViewSet(ProductChildViewSet):
    queryset = ProductImage.objects.order_by("id")
    serializer_class = ProductImageSerializer
    permission_classes = [IsAdminOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(product=self.get_product())


class WishlistView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        products = Product.objects.filter(wishlistitem__user=request.user)
        products = products.prefetch_related("images").order_by("-wishlistitem__created_at")
        return Response(ProductSerializer(products, many=True).data)


class WishlistItemView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, product_id):
        product = get_object_or_404(Product, pk=product_id)
        WishlistItem.objects.get_or_create(user=request.user, product=product)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def delete(self, request, product_id):
        WishlistItem.objects.filter(user=request.user, product_id=product_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
