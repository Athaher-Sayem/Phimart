import logging
from decimal import Decimal, InvalidOperation
from uuid import UUID

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from order import sslcommerz
from order.models import Order, Payment

logger = logging.getLogger(__name__)
CURRENCY = "USD"  # the currency of product prices


def start_payment(order, return_url, ipn_url):
    if order.payment_method != Order.ONLINE or order.status != Order.NOT_PAID or order.paid_at:
        raise ValidationError({"detail": "This order is not waiting for an online payment"})
    payment = Payment.objects.create(order=order, amount=order.total_price, currency=CURRENCY)
    return sslcommerz.open_payment_page(payment, return_url, ipn_url)


def _matches(payment, answer):
    try:
        amount = Decimal(str(answer.get("currency_amount")))
    except InvalidOperation:
        return False
    return answer.get("currency_type") == payment.currency and amount == payment.amount


def _find_payment(answer):
    try:
        return Payment.objects.get(pk=UUID(str(answer.get("tran_id"))))
    except (ValueError, Payment.DoesNotExist):
        return None


def confirm_payment(validation_id):
    """Record a payment if SSLCommerz confirms it. Safe to call many times.

    Both the customer's return and the gateway's own notification end up here, in any order.
    """
    if not validation_id:
        return False
    answer = sslcommerz.validate(validation_id)
    payment = _find_payment(answer)
    if payment is None or answer.get("status") not in ("VALID", "VALIDATED"):
        return False
    if not _matches(payment, answer):
        logger.error("Payment %s does not match its order amount", payment.pk)
        return False

    with transaction.atomic():
        order = Order.objects.select_for_update().get(pk=payment.order_id)
        payment.refresh_from_db()
        if payment.paid_at:
            return True
        payment.paid_at = timezone.now()
        payment.validation_id = validation_id
        payment.bank_transaction_id = answer.get("bank_tran_id") or ""
        payment.is_risky = str(answer.get("risk_level")) != "0"
        payment.save()
        if order.paid_at:
            logger.error("Order %s was paid twice, refund payment %s", order.pk, payment.pk)
            return True
        order.paid_at = payment.paid_at
        # Risky payments wait for staff. An order cancelled meanwhile stays cancelled, to refund.
        if order.status == Order.NOT_PAID and not payment.is_risky:
            order.status = Order.READY_TO_SHIP
        order.save(update_fields=["paid_at", "status", "updated_at"])
    return True
