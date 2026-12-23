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

    def validate(self, attrs):
        request = self.context.get('request')
        if request and getattr(request, 'FILES', None):
            files = request.FILES.getlist('uploaded_images')
            if not files and 'image' in request.FILES:
                files = [request.FILES['image']]
            if len(files) > 10:
                raise serializers.ValidationError(
                    {'uploaded_images': 'Maximum 10 photos allowed.'}
                )
            image_validator = serializers.ImageField()
            for img in files:
                image_validator.to_internal_value(img)
                if hasattr(img, 'seek'):
                    img.seek(0)
        return attrs

    def _save_uploaded_images(self, vehicle, request):
        if not request or not getattr(request, 'FILES', None):
            return
        files = request.FILES.getlist('uploaded_images')
        if not files and 'image' in request.FILES:
            files = [request.FILES['image']]
        if not files:
            return
        for img in files[:10]:
            if hasattr(img, 'seek'):
                img.seek(0)
            VehicleImage.objects.create(
                vehicle=vehicle,
                image=img,
                category='EXTERIOR',
            )
        if hasattr(vehicle, '_prefetched_objects_cache'):
            vehicle._prefetched_objects_cache.pop('gallery', None)

    def create(self, validated_data):
        request = self.context.get('request')
        vehicle = super().create(validated_data)
        self._save_uploaded_images(vehicle, request)
        return vehicle

    def update(self, instance, validated_data):
        request = self.context.get('request')
        vehicle = super().update(instance, validated_data)
        self._save_uploaded_images(vehicle, request)
        return vehicle

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not data.get('image_url'):
            gallery = data.get('gallery') or []
            if gallery:
                data['image_url'] = gallery[0].get('image_url') or gallery[0].get('image') or ''
        return data