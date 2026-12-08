from django.urls import path
from .views import ServiceBookingListCreateView, ServiceBookingDetailView

urlpatterns = [
    path('bookings/', ServiceBookingListCreateView.as_view(), name='booking-list-create'),
    path('bookings/<int:pk>/', ServiceBookingDetailView.as_view(), name='booking-detail'),
]