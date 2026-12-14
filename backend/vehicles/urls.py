from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VehicleViewSet, proxy_image

# DRF Router for vehicle endpoints (/api/vehicles/ and /api/vehicles/<id>/)
router = DefaultRouter()
router.register(r'vehicles', VehicleViewSet, basename='vehicle')

urlpatterns = [
    # Image proxy endpoint to bypass third-party 403 CDN blocks
    path('proxy-image/', proxy_image, name='proxy_image'),

    # Vehicle CRUD & Detail endpoints
    path('', include(router.urls)),
]