from django.contrib import admin

from order.models import Cart, CartItem, Coupon, Order, OrderItem, Payment


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ["id", "user"]


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ["code", "percent", "minimum_total", "max_uses", "expires_at", "is_active"]


class ReadOnlyAdmin(admin.ModelAdmin):
    """Orders and payments change only through the API, which keeps stock correct."""

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(ReadOnlyAdmin):
    list_display = ["id", "user", "status", "payment_method", "paid_at", "total_price"]
    list_filter = ["status", "payment_method"]


@admin.register(Payment)
class PaymentAdmin(ReadOnlyAdmin):
    list_display = ["id", "order", "amount", "currency", "paid_at", "is_risky"]
    list_filter = ["is_risky"]


admin.site.register(CartItem)
admin.site.register(OrderItem, ReadOnlyAdmin)
