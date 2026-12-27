from decimal import ROUND_HALF_UP, Decimal

from django.utils import timezone
from rest_framework.exceptions import ValidationError

from order.models import Coupon, Order


def find_coupon(code, user_id, subtotal, lock=False):
    """Return a coupon this customer can use now, or explain why not."""
    coupons = Coupon.objects.select_for_update() if lock else Coupon.objects
    coupon = coupons.filter(code__iexact=code.strip(), is_active=True).first()
    if coupon is None or (coupon.expires_at and coupon.expires_at <= timezone.now()):
        raise ValidationError({"coupon": ["This coupon is not valid"]})
    if subtotal < coupon.minimum_total:
        raise ValidationError(
            {"coupon": [f"This coupon needs an order of at least {coupon.minimum_total}"]}
        )
    # Cancelled orders give their use back.
    used = coupon.orders.exclude(status=Order.CANCLED)
    if used.filter(user_id=user_id).exists():
        raise ValidationError({"coupon": ["You have already used this coupon"]})
    if coupon.max_uses is not None and used.count() >= coupon.max_uses:
        raise ValidationError({"coupon": ["This coupon has been used up"]})
    return coupon


def discount_for(coupon, subtotal):
    amount = subtotal * coupon.percent / Decimal(100)
    return amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
