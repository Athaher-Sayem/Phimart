from rest_framework import serializers

from order import sslcommerz
from order.models import Cart, CartItem, Order, OrderItem
from order.services import OrderService
from product.models import Product


class EmptySerializer(serializers.Serializer):
    pass


class SimpleProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "price"]


class CartItemSerializer(serializers.ModelSerializer):
    product = SimpleProductSerializer()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ["id", "product", "quantity", "total_price"]

    def get_total_price(self, cart_item):
        return cart_item.quantity * cart_item.product.price


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["id", "user", "items", "total_price"]
        read_only_fields = ["user"]

    def get_total_price(self, cart):
        return sum(item.product.price * item.quantity for item in cart.items.all())


def check_stock(product, quantity):
    if quantity > product.stock:
        raise serializers.ValidationError(
            {"quantity": [f"Only {product.stock} of {product.name} left in stock"]}
        )


class AddCartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.PrimaryKeyRelatedField(
        source="product", queryset=Product.objects.all()
    )

    class Meta:
        model = CartItem
        fields = ["id", "product_id", "quantity"]

    def create(self, validated_data):
        cart = self.context["cart"]
        product, quantity = validated_data["product"], validated_data["quantity"]
        item = CartItem.objects.filter(cart=cart, product=product).first()
        if item is None:
            item = CartItem(cart=cart, product=product, quantity=0)
        item.quantity += quantity
        check_stock(product, item.quantity)
        item.save()
        return item


class UpdateCartItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = CartItem
        fields = ["quantity"]

    def update(self, instance, validated_data):
        check_stock(instance.product, validated_data.get("quantity", instance.quantity))
        return super().update(instance, validated_data)


class OrderItemSerializer(serializers.ModelSerializer):
    product = SimpleProductSerializer()

    class Meta:
        model = OrderItem
        fields = ["id", "product", "price", "quantity", "total_price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "user",
            "status",
            "payment_method",
            "paid_at",
            "shipping_address",
            "phone_number",
            "discount",
            "total_price",
            "created_at",
            "items",
        ]
        read_only_fields = fields


class CreateOrderSerializer(serializers.Serializer):
    cart_id = serializers.UUIDField()
    shipping_address = serializers.CharField(max_length=500)
    phone_number = serializers.RegexField(
        r"^\+?[0-9][0-9 -]{6,18}$", error_messages={"invalid": "Enter a valid phone number"}
    )
    payment_method = serializers.ChoiceField(
        choices=Order.PAYMENT_METHODS, default=Order.CASH_ON_DELIVERY
    )

    coupon_code = serializers.CharField(max_length=30, required=False, allow_blank=True)

    def validate_payment_method(self, method):
        if method == Order.ONLINE and not sslcommerz.is_configured():
            raise serializers.ValidationError("Online payment is not available")
        return method

    def create(self, validated_data):
        return OrderService.create_order(
            user_id=self.context["request"].user.id, **validated_data
        )

    def to_representation(self, instance):
        return OrderSerializer(instance).data


class CouponCheckSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=30)


class UpdateOrderSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.STATUS_CHOICES)
