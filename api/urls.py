from django.urls import include, path
from rest_framework_nested import routers

from order.views import (
    CartitemViewSet,
    CartViewSet,
    CouponCheckView,
    OrderViewSet,
    PaymentIPNView,
    PaymentOptionsView,
    PaymentReturnView,
    ReleaseUnpaidOrdersView,
    SalesReportView,
)
from product.views import (
    CategoryViewSet,
    ProductImageViewSet,
    ProductViewSet,
    ReviewViewSet,
    WishlistItemView,
    WishlistView,
)

router = routers.DefaultRouter()
router.register('products',ProductViewSet, basename='products')
router.register('categories',CategoryViewSet)
router.register('carts',CartViewSet, basename = 'carts')
router.register('orders',OrderViewSet, basename = 'orders')


product_router = routers.NestedDefaultRouter(router , 'products', lookup='product' )
product_router.register('reviews', ReviewViewSet, basename='product-review')
product_router.register('images', ProductImageViewSet, basename='product-images')

cart_router = routers.NestedDefaultRouter(router , 'carts', lookup='cart' )
cart_router.register('items', CartitemViewSet , basename='cart-item')

urlpatterns = [
    path('', include(router.urls)),
    path('', include(product_router.urls)),
    path('', include(cart_router.urls)),
    path('wishlist/', WishlistView.as_view(), name='wishlist'),
    path('wishlist/<int:product_id>/', WishlistItemView.as_view(), name='wishlist-item'),
    path('coupons/check/', CouponCheckView.as_view(), name='coupon-check'),
    path('reports/sales/', SalesReportView.as_view(), name='sales-report'),
    path('cron/release-unpaid-orders/', ReleaseUnpaidOrdersView.as_view(), name='release-unpaid'),
    path('payments/options/', PaymentOptionsView.as_view(), name='payment-options'),
    path('payments/ipn/', PaymentIPNView.as_view(), name='payment-ipn'),
    path('payments/return/', PaymentReturnView.as_view(), name='payment-return'),
     path('auth/', include('djoser.urls')),
    path('auth/', include('djoser.urls.jwt')),
]

