from uuid import uuid4

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from product.models import Product
from users.models import User

# Create your models here.


class Cart(models.Model):
    id = models.UUIDField(primary_key=True,default=uuid4,editable=False)
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="cart")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart of {self.user.first_name}"


class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(validators= [MinValueValidator(1)])

    class Meta:
        unique_together =[['cart','product']]

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"


class Coupon(models.Model):
    code = models.CharField(max_length=30, unique=True)
    # Below 100, so an order always has something to pay.
    percent = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(90)])
    minimum_total = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    max_uses = models.PositiveIntegerField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        self.code = self.code.strip().upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.code} ({self.percent}%)"


class Order(models.Model):
    NOT_PAID = 'Not Paid'
    READY_TO_SHIP = 'Ready To Ship'
    SHIPPED = 'Shipped'
    DELIVERED = 'Delivered'
    CANCLED = 'Canceled'
    STATUS_CHOICES = [
        (NOT_PAID, 'Pending'),
        (READY_TO_SHIP, 'Ready To Ship'),
        (SHIPPED, 'Shipped'),
        (DELIVERED, 'Delivered'),
        (CANCLED, 'Cancled')
    ]
    CASH_ON_DELIVERY = "Cash on delivery"
    ONLINE = "Online"
    PAYMENT_METHODS = [
        (CASH_ON_DELIVERY, "Cash on delivery"),
        (ONLINE, "Online payment"),
    ]
    id = models.UUIDField(primary_key=True,default=uuid4,editable=False)
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="orders")
    payment_method = models.CharField(
        max_length=20, choices=PAYMENT_METHODS, default=CASH_ON_DELIVERY)
    paid_at = models.DateTimeField(null=True, blank=True)
    # Copied at checkout: later profile edits must not redirect a parcel.
    shipping_address = models.TextField(default="")
    phone_number = models.CharField(max_length=20, default="")
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=NOT_PAID)
    coupon = models.ForeignKey(
        Coupon, on_delete=models.PROTECT, null=True, blank=True, related_name="orders")
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    # What the customer pays, after the discount.
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order {self.id} by {self.user.first_name} - {self.status}"


class Payment(models.Model):
    """One attempt to pay an order online. Its id is the gateway's transaction id."""

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.PROTECT, related_name="payments")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3)
    paid_at = models.DateTimeField(null=True, blank=True)
    is_risky = models.BooleanField(default=False)
    validation_id = models.CharField(max_length=100, blank=True)
    bank_transaction_id = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.amount} {self.currency} for order {self.order_id}"


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"