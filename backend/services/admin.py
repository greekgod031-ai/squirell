from django.contrib import admin
from .models import ServiceBooking

@admin.register(ServiceBooking)
class ServiceBookingAdmin(admin.ModelAdmin):
    list_display = ('customer_name', 'phone_number', 'vehicle_model', 'service_mode', 'preferred_date', 'status')
    list_filter = ('status', 'vehicle_type', 'service_mode', 'city')
    search_fields = ('customer_name', 'phone_number', 'vehicle_model', 'city')
    # Admin panel se hi seedha status (Pending -> Confirmed -> Completed) badal paoge
    list_editable = ('status',)
