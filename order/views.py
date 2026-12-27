from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.mixins import (
    CreateModelMixin,
    DestroyModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
)
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet, ModelViewSet

from order.models import Cart, CartItem, Order
from order.serializers import (
    AddCartItemSerializer,
    CartItemSerializer,
    CartSerializer,
    CreateOrderSerializer,
    EmptySerializer,
    OrderSerializer,
    UpdateCartItemSerializer,
    UpdateOrderSerializer,
)
from order.services import OrderService


class CartViewSet(CreateModelMixin, RetrieveModelMixin, DestroyModelMixin, GenericViewSet):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Cart.objects.none()
        return Cart.objects.prefetch_related("items__product").filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        """Return the user's cart, creating it the first time."""
        cart, created = self.get_queryset().get_or_create(user=request.user)
        code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(self.get_serializer(cart).data, status=code)


class CartitemViewSet(ModelViewSet):
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]
    permission_classes = [IsAuthenticated]

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        self.cart = get_object_or_404(Cart, pk=self.kwargs["cart_pk"], user=request.user)

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return CartItem.objects.none()
        return CartItem.objects.select_related("product").filter(cart=self.cart).order_by("id")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return AddCartItemSerializer
        if self.request.method == "PATCH":
            return UpdateCartItemSerializer
        return CartItemSerializer

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "cart": getattr(self, "cart", None)}


class OrderViewSet(
    CreateModelMixin, ListModelMixin, RetrieveModelMixin, DestroyModelMixin, GenericViewSet
):
    """Orders are never edited directly: status changes go through OrderService."""

    def get_permissions(self):
        if self.action in ["update_status", "destroy"]:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        return {
            "create": CreateOrderSerializer,
            "cancel": EmptySerializer,
            "update_status": UpdateOrderSerializer,
        }.get(self.action, OrderSerializer)

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Order.objects.none()
        orders = Order.objects.prefetch_related("items__product").order_by("-created_at")
        if self.request.user.is_staff:
            return orders
        return orders.filter(user=self.request.user)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = OrderService.cancel_order(order=self.get_object(), user=request.user)
        return Response({"status": order.status})

    @action(detail=True, methods=["patch"])
    def update_status(self, request, pk=None):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = OrderService.change_status(
            self.get_object(), serializer.validated_data["status"]
        )
        return Response({"status": order.status})
