from django.contrib import admin
from .models import Vehicle, VehicleImage

class VehicleImageInline(admin.TabularInline):
    model = VehicleImage
    extra = 10  # Ek baar mein 10 image slots khulenge (aur bhi add kar sakte ho)

@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ('brand', 'title', 'body_type', 'price', 'max_price', 'is_popular', 'is_approved')
    list_filter = ('vehicle_type', 'body_type', 'fuel_type', 'is_popular')
    search_fields = ('brand', 'title')
    inlines = [VehicleImageInline]