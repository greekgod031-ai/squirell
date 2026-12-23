from django.conf import settings
from django.db import models


class Vehicle(models.Model):
    CONDITION_CHOICES = [
        ('NEW', 'New'),
        ('USED', 'Used'),
    ]
    VEHICLE_TYPE_CHOICES = [
        ('2W', '2-Wheeler'),
        ('4W', '4-Wheeler'),
    ]
    FUEL_TYPE_CHOICES = [
        ('PETROL', 'Petrol'),
        ('DIESEL', 'Diesel'),
        ('ELECTRIC', 'Electric'),
        ('CNG', 'CNG'),
        ('HYBRID', 'Hybrid'),
    ]

    # Owner link (nullable for existing catalog vehicles)
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='listed_vehicles',
        null=True,
        blank=True,
    )

    # Basic Info
    brand = models.CharField(max_length=100)
    title = models.CharField(max_length=200)
    condition = models.CharField(max_length=10, choices=CONDITION_CHOICES, default='NEW')
    vehicle_type = models.CharField(max_length=10, choices=VEHICLE_TYPE_CHOICES, default='4W')
    fuel_type = models.CharField(max_length=20, choices=FUEL_TYPE_CHOICES, default='PETROL')

    # Prices (CarDekho Base to Top Range)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    max_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    # Categories & Slider Flags
    body_type = models.CharField(max_length=50, blank=True, default='')       # SUV, Hatchback, Sedan, MUV
    sub_category = models.CharField(max_length=50, blank=True, default='')    # Sub-compact, Compact, Full size
    is_popular = models.BooleanField(default=True)

    # Main Card Image URL
    image_url = models.URLField(max_length=500, blank=True, default='')

    # Location & Description
    address = models.CharField(max_length=255, blank=True, default='')
    city = models.CharField(max_length=100, default='Bhopal')
    state = models.CharField(max_length=100, default='Madhya Pradesh')
    pincode = models.CharField(max_length=10, blank=True, default='')
    latitude = models.FloatField(null=True, blank=True, db_index=True)
    longitude = models.FloatField(null=True, blank=True, db_index=True)
    description = models.TextField(blank=True, default='')

    # Complete Specs for Detail Page
    engine = models.CharField(max_length=100, blank=True, default='')
    power = models.CharField(max_length=100, blank=True, default='')
    torque = models.CharField(max_length=100, blank=True, default='')
    mileage = models.CharField(max_length=100, blank=True, default='')
    transmission = models.CharField(max_length=100, blank=True, default='')
    fuel_tank = models.CharField(max_length=50, blank=True, default='')
    seating_capacity = models.CharField(max_length=50, blank=True, default='5 Seater')
    boot_space = models.CharField(max_length=50, blank=True, default='')
    ground_clearance = models.CharField(max_length=50, blank=True, default='')
    safety_rating = models.CharField(max_length=100, blank=True, default='')
    top_speed = models.CharField(max_length=50, blank=True, default='')

    # Variants, Pros & Cons
    variants = models.JSONField(default=list, blank=True)
    pros = models.JSONField(default=list, blank=True)
    cons = models.JSONField(default=list, blank=True)

    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.brand} {self.title}"


class VehicleImage(models.Model):
    CATEGORY_CHOICES = [
        ('EXTERIOR', 'Exterior'),
        ('INTERIOR', 'Interior'),
        ('DASHBOARD', 'Dashboard'),
        ('FEATURES', 'Features'),
    ]
    vehicle = models.ForeignKey(Vehicle, related_name='gallery', on_delete=models.CASCADE)
    image = models.ImageField(upload_to='vehicles/gallery/', blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, default='')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='EXTERIOR')
    caption = models.CharField(max_length=100, blank=True, default='')

    def __str__(self):
        return f"{self.vehicle.brand} {self.vehicle.title} - {self.category}"