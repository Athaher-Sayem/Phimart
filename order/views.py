from django.conf import settings
from django.http import HttpResponseRedirect
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.utils.crypto import constant_time_compare
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.mixins import (
    CreateModelMixin,
    DestroyModelMixin,
    ListModelMixin,
    RetrieveModelMixin,
)
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView
from rest_framework.viewsets import GenericViewSet, ModelViewSet

from order import sslcommerz
from order.coupons import discount_for, find_coupon
from order.models import Cart, CartItem, Order
from order.payments import confirm_payment, start_payment
from order.reports import sales_report
from order.serializers import (
    AddCartItemSerializer,
    CartItemSerializer,
    CartSerializer,
    CouponCheckSerializer,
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
            "pay": EmptySerializer,
            "update_status": UpdateOrderSerializer,
        }.get(self.action, OrderSerializer)

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Order.objects.none()
        orders = Order.objects.prefetch_related("items__product").order_by("-created_at")
        if self.request.user.is_staff:
            return orders
        return orders.filter(user=self.request.user)

    def perform_destroy(self, order):
        if order.payments.exists():
            raise ValidationError({"detail": "Orders with online payments must be kept"})
        super().perform_destroy(order)

    @action(detail=True, methods=["post"])
    def pay(self, request, pk=None):
        """Return the address of the page where the customer pays."""
        order = get_object_or_404(self.get_queryset(), pk=pk, user=request.user)
        url = start_payment(
            order,
            return_url=request.build_absolute_uri(reverse("payment-return")),
            ipn_url=request.build_absolute_uri(reverse("payment-ipn")),
        )
        return Response({"url": url})

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = OrderService.cancel_order(order=self.get_object(), user=request.user)
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["patch"])
    def update_status(self, request, pk=None):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = OrderService.change_status(
            self.get_object(), serializer.validated_data["status"]
        )
        return Response(OrderSerializer(order).data)


class CouponThrottle(UserRateThrottle):
    """Slow down guessing of coupon codes."""

    rate = "20/min"
    scope = "coupon"


class CouponCheckView(APIView):
    """Show what a coupon would take off the customer's cart. Checkout checks it again."""

    permission_classes = [IsAuthenticated]
    throttle_classes = [CouponThrottle]

    def post(self, request):
        serializer = CouponCheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = get_object_or_404(Cart.objects.prefetch_related("items__product"), user=request.user)
        subtotal = sum(item.product.price * item.quantity for item in cart.items.all())
        coupon = find_coupon(serializer.validated_data["code"], request.user.id, subtotal)
        discount = discount_for(coupon, subtotal)
        return Response({"code": coupon.code, "discount": discount, "total": subtotal - discount})


class SalesReportView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        days = request.query_params.get("days", "30")
        if days not in ("7", "30", "90"):
            raise ValidationError({"days": ["Choose 7, 30 or 90"]})
        return Response(sales_report(int(days)))


class PaymentOptionsView(APIView):
    """Tell the storefront which ways to pay it can offer."""

    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({"online": sslcommerz.is_configured()})


class PaymentIPNView(APIView):
    """SSLCommerz calls this itself, even if the customer closes the browser."""

    authentication_classes = []
    permission_classes = []

    def post(self, request):
        return Response({"confirmed": confirm_payment(request.data.get("val_id"))})


class PaymentReturnView(APIView):
    """SSLCommerz sends the customer's browser here after paying, failing or cancelling."""

    authentication_classes = []
    permission_classes = []

    def post(self, request):
        try:
            outcome = "paid" if confirm_payment(request.data.get("val_id")) else "unpaid"
        except sslcommerz.GatewayUnavailable:
            outcome = "checking"  # the gateway's own notification will still arrive
        return HttpResponseRedirect(
            f"{settings.FRONTEND_URL}/dashboard/orders?payment={outcome}", status=303
        )


class ReleaseUnpaidOrdersView(APIView):
    """Called once a day by Vercel Cron, which sends CRON_SECRET as a bearer token."""

    authentication_classes = []
    permission_classes = []
    swagger_schema = None

    def get(self, request):
        expected = f"Bearer {settings.CRON_SECRET}"
        given = request.headers.get("Authorization", "")
        if not settings.CRON_SECRET or not constant_time_compare(given, expected):
            raise PermissionDenied
        return Response({"released": OrderService.release_all_unpaid()})
