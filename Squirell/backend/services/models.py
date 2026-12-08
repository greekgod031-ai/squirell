from django.db import models

class ServiceBooking(models.Model):
    VEHICLE_TYPE_CHOICES = [
        ('2W', '2-Wheeler'),
        ('4W', '4-Wheeler'),
    ]

    SERVICE_MODE_CHOICES = [
        ('DOORSTEP', 'Doorstep Service'),
        ('CENTER', 'Service Centre'),
    ]

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('CONFIRMED', 'Confirmed'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    customer_name = models.CharField(max_length=100)
    phone_number = models.CharField(max_length=15)
    vehicle_type = models.CharField(max_length=2, choices=VEHICLE_TYPE_CHOICES, default='2W')
    vehicle_model = models.CharField(max_length=100)  # e.g., Honda Activa / Swift Dzire
    service_mode = models.CharField(max_length=10, choices=SERVICE_MODE_CHOICES, default='DOORSTEP')
    issue_description = models.TextField()            # e.g., General service, oil change, brake issue
    address = models.TextField()
    city = models.CharField(max_length=50)
    preferred_date = models.DateField()
    preferred_time_slot = models.CharField(max_length=50)  # e.g., 10:00 AM - 12:00 PM
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer_name} - {self.vehicle_model} ({self.status})"