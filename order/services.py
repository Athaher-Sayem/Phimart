from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from order.coupons import discount_for, find_coupon
from order.models import Cart, Order, OrderItem
from product.models import Product


class OrderService:
    """Every change to an order goes through here so stock stays correct."""

    NEXT_STATUSES = {
        Order.NOT_PAID: {Order.READY_TO_SHIP, Order.CANCLED},
        Order.READY_TO_SHIP: {Order.SHIPPED, Order.CANCLED},
        Order.SHIPPED: {Order.DELIVERED},
        Order.DELIVERED: set(),
        Order.CANCLED: set(),
    }

    @staticmethod
    def _lock_products(product_ids):
        # A fixed locking order prevents two checkouts from deadlocking.
        products = Product.objects.select_for_update().filter(pk__in=product_ids)
        return {product.pk: product for product in products.order_by("pk")}

    @classmethod
    @transaction.atomic
    def create_order(cls, user_id, cart_id, coupon_code="", **delivery):
        cart = Cart.objects.select_for_update().filter(pk=cart_id, user_id=user_id).first()
        if cart is None:
            raise ValidationError({"cart_id": ["No cart found with this cart id"]})

        cart_items = list(cart.items.all())
        if not cart_items:
            raise ValidationError({"cart_id": ["Cart is empty"]})

        products = cls._lock_products([item.product_id for item in cart_items])
        order_items = []
        for item in cart_items:
            product = products[item.product_id]
            if item.quantity > product.stock:
                raise ValidationError(
                    {"detail": f"Only {product.stock} of {product.name} left in stock"}
                )
            product.stock -= item.quantity
            order_items.append(
                OrderItem(
                    product=product,
                    price=product.price,
                    quantity=item.quantity,
                    total_price=product.price * item.quantity,
                )
            )

        subtotal = sum(item.total_price for item in order_items)
        coupon, discount = None, 0
        if coupon_code:
            coupon = find_coupon(coupon_code, user_id, subtotal, lock=True)
            discount = discount_for(coupon, subtotal)
        order = Order.objects.create(
            user_id=user_id,
            coupon=coupon,
            discount=discount,
            total_price=subtotal - discount,
            **delivery,
        )
        for item in order_items:
            item.order = order
        OrderItem.objects.bulk_create(order_items)
        Product.objects.bulk_update(products.values(), ["stock"])
        cart.delete()
        return order

    @classmethod
    @transaction.atomic
    def change_status(cls, order, new_status):
        order = Order.objects.select_for_update().get(pk=order.pk)
        if new_status not in cls.NEXT_STATUSES[order.status]:
            raise ValidationError(
                {"detail": f"An order that is {order.status} cannot become {new_status}"}
            )
        unpaid_online = order.payment_method == Order.ONLINE and not order.paid_at
        if new_status == Order.READY_TO_SHIP and unpaid_online:
            raise ValidationError({"detail": "This order has not been paid online yet"})
        if new_status == Order.CANCLED:
            cls._restore_stock(order)
        if new_status == Order.DELIVERED and not order.paid_at:
            order.paid_at = timezone.now()  # cash collected at the door
        order.status = new_status
        order.save(update_fields=["status", "paid_at", "updated_at"])
        return order

    @classmethod
    @transaction.atomic
    def cancel_order(cls, order, user):
        order = Order.objects.select_for_update().get(pk=order.pk)
        if not user.is_staff and order.user_id != user.id:
            raise PermissionDenied({"detail": "You can cancel only your own order"})
        if not user.is_staff and order.paid_at:
            raise ValidationError(
                {"detail": "This order is already paid. Contact the shop to cancel and refund it"}
            )
        return cls.change_status(order, Order.CANCLED)

    @classmethod
    @transaction.atomic
    def release_unpaid(cls, order):
        """Cancel an abandoned online order, unless its payment arrived meanwhile."""
        order = Order.objects.select_for_update().get(pk=order.pk)
        if order.paid_at or order.status != Order.NOT_PAID:
            return False
        cls.change_status(order, Order.CANCLED)
        return True

    @classmethod
    def release_all_unpaid(cls, hours=24):
        limit = timezone.now() - timedelta(hours=hours)
        waiting = Order.objects.filter(
            payment_method=Order.ONLINE,
            status=Order.NOT_PAID,
            paid_at=None,
            created_at__lt=limit,
        )
        return sum(cls.release_unpaid(order) for order in waiting)

    @classmethod
    def _restore_stock(cls, order):
        items = list(order.items.all())
        products = cls._lock_products([item.product_id for item in items])
        for item in items:
            products[item.product_id].stock += item.quantity
        Product.objects.bulk_update(products.values(), ["stock"])
