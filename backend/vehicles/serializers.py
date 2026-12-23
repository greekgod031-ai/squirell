from rest_framework import serializers
from .models import Vehicle, VehicleImage


class VehicleImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleImage
        fields = ['id', 'image', 'image_url', 'category', 'caption']


class VehicleSerializer(serializers.ModelSerializer):
    gallery = VehicleImageSerializer(many=True, read_only=True)
    seller_name = serializers.SerializerMethodField()
    distance_km = serializers.SerializerMethodField()

    class Meta:
        model = Vehicle
        fields = '__all__'
        read_only_fields = ['seller', 'is_approved', 'created_at']

    def get_seller_name(self, obj):
        if not obj.seller:
            return ''
        return (obj.seller.first_name or obj.seller.get_full_name() or obj.seller.username or '').strip()

    def get_distance_km(self, obj):
        return getattr(obj, '_distance_km', None)