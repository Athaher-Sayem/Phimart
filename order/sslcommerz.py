"""The two SSLCommerz calls the shop needs: open a payment page and validate a payment."""

import logging

import requests
from django.conf import settings
from rest_framework.exceptions import APIException

logger = logging.getLogger(__name__)
TIMEOUT = 15


class GatewayUnavailable(APIException):
    status_code = 503
    default_detail = "Online payment is not available right now. Please try again later."


def is_configured():
    return bool(settings.SSLCOMMERZ_STORE_ID and settings.SSLCOMMERZ_STORE_PASSWORD)


def _call(method, path, fields):
    if not is_configured():
        raise GatewayUnavailable
    fields = {
        **fields,
        "store_id": settings.SSLCOMMERZ_STORE_ID,
        "store_passwd": settings.SSLCOMMERZ_STORE_PASSWORD,
    }
    body = {"params": fields} if method == "GET" else {"data": fields}
    try:
        response = requests.request(
            method, f"{settings.SSLCOMMERZ_URL}{path}", timeout=TIMEOUT, **body
        )
        response.raise_for_status()
        return response.json()
    except (requests.RequestException, ValueError) as error:
        # The message can contain the URL, and with it the store password.
        logger.error("SSLCommerz call to %s failed: %s", path, type(error).__name__)
        raise GatewayUnavailable from None


def open_payment_page(payment, return_url, ipn_url):
    """Return the address of the page where the customer pays."""
    order = payment.order
    answer = _call(
        "POST",
        "/gwprocess/v4/api.php",
        {
            "tran_id": payment.id,
            "total_amount": payment.amount,
            "currency": payment.currency,
            "success_url": return_url,
            "fail_url": return_url,
            "cancel_url": return_url,
            "ipn_url": ipn_url,
            "cus_name": order.user.get_full_name() or order.user.email,
            "cus_email": order.user.email,
            "cus_phone": order.phone_number,
            "cus_add1": order.shipping_address,
            "cus_city": "N/A",
            "cus_country": "Bangladesh",
            "shipping_method": "NO",
            "num_of_item": order.items.count(),
            "product_name": f"Phimart order {order.id}",
            "product_category": "General",
            "product_profile": "general",
        },
    )
    if answer.get("status") != "SUCCESS" or not answer.get("GatewayPageURL"):
        logger.error("SSLCommerz refused a session: %s", answer.get("failedreason"))
        raise GatewayUnavailable
    return answer["GatewayPageURL"]


def validate(validation_id):
    """Ask SSLCommerz about a payment. Only this answer may be trusted."""
    return _call(
        "GET",
        "/validator/api/validationserverAPI.php",
        {"val_id": validation_id, "format": "json"},
    )
