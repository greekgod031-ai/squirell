from rest_framework import serializers
from .models import ServiceBooking

class ServiceBookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceBooking
        fields = '__all__'
        # User khud se booking status change nahi kar sakta, sirf Admin karega
        read_only_fields = ['status', 'created_at']