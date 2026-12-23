import math
import urllib.request
from django.http import HttpResponse
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.views import get_user_from_request
from .models import Vehicle
from .serializers import VehicleSerializer


def haversine_km(lat1, lng1, lat2, lng2):
    r = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lng / 2) ** 2
    )
    a = min(1.0, max(0.0, a))
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = (
            Vehicle.objects.select_related('seller')
            .prefetch_related('gallery')
            .order_by('-id')
        )
        if self.action != 'list':
            return queryset

        queryset = queryset.filter(is_approved=True)
        condition = self.request.query_params.get('condition')
        fuel_type = self.request.query_params.get('fuel_type')
        vehicle_type = self.request.query_params.get('vehicle_type')

        if condition:
            queryset = queryset.filter(condition=condition.upper())
        if fuel_type:
            queryset = queryset.filter(fuel_type=fuel_type.upper())
        if vehicle_type:
            queryset = queryset.filter(vehicle_type=vehicle_type.upper())

        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())

        lat_param = request.query_params.get('lat')
        lng_param = request.query_params.get('lng')
        radius_param = request.query_params.get('radius')
        limit_param = request.query_params.get('limit')

        empty_vals = (None, '', 'null', 'undefined')
        results = queryset

        if lat_param not in empty_vals and lng_param not in empty_vals:
            try:
                buyer_lat = float(lat_param)
                buyer_lng = float(lng_param)
                if not (-90 <= buyer_lat <= 90 and -180 <= buyer_lng <= 180):
                    raise ValueError
                radius_km = 15.0 if radius_param in empty_vals else max(0.1, float(radius_param))
            except ValueError:
                return Response(
                    {'error': 'Invalid location coordinates or radius.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            lat_delta = radius_km / 111.0
            cos_lat = max(math.cos(math.radians(buyer_lat)), 0.01)
            lng_delta = radius_km / (111.0 * cos_lat)

            candidates = queryset.filter(
                latitude__isnull=False,
                longitude__isnull=False,
                latitude__gte=buyer_lat - lat_delta,
                latitude__lte=buyer_lat + lat_delta,
                longitude__gte=buyer_lng - lng_delta,
                longitude__lte=buyer_lng + lng_delta,
            )

            nearby = []
            for vehicle in candidates:
                dist = haversine_km(buyer_lat, buyer_lng, vehicle.latitude, vehicle.longitude)
                if dist <= radius_km:
                    vehicle._distance_km = round(dist, 1)
                    nearby.append(vehicle)

            nearby.sort(key=lambda v: (v._distance_km, -v.id))
            results = nearby

        if limit_param not in empty_vals:
            try:
                limit_val = max(0, int(limit_param))
                results = results[:limit_val]
            except ValueError:
                pass

        page = self.paginate_queryset(results)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(results, many=True)
        return Response(serializer.data)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if not instance.is_approved:
            user = get_user_from_request(request)
            if not user or (not user.is_staff and instance.seller_id != user.id):
                return Response({'error': 'Vehicle not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        user = get_user_from_request(request)
        if not user:
            return Response(
                {'error': 'Please login to list a vehicle.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Change is_approved=True to is_approved=False if you want admin approval before listings go live
        serializer.save(seller=user, is_approved=True)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def update(self, request, *args, **kwargs):
        user = get_user_from_request(request)
        if not user:
            return Response({'error': 'Please login first.'}, status=status.HTTP_401_UNAUTHORIZED)

        instance = self.get_object()
        if not user.is_staff and instance.seller_id != user.id:
            return Response(
                {'error': 'You can only edit your own listed vehicles.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        user = get_user_from_request(request)
        if not user:
            return Response({'error': 'Please login first.'}, status=status.HTTP_401_UNAUTHORIZED)

        instance = self.get_object()
        if not user.is_staff and instance.seller_id != user.id:
            return Response(
                {'error': 'You can only delete your own listed vehicles.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=False, methods=['get'], url_path='my-listings')
    def my_listings(self, request):
        user = get_user_from_request(request)
        if not user:
            return Response(
                {'error': 'Please login to view your listings.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        listings = (
            Vehicle.objects.filter(seller=user)
            .select_related('seller')
            .prefetch_related('gallery')
            .order_by('-created_at', '-id')
        )
        serializer = self.get_serializer(listings, many=True)
        return Response(serializer.data)


def proxy_image(request):
    img_url = request.GET.get('url')
    if not img_url:
        return HttpResponse(status=400)
    try:
        req = urllib.request.Request(
            img_url,
            headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Referer': 'https://www.carwale.com/'
            }
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            content_type = response.info().get_content_type() or 'image/jpeg'
            return HttpResponse(response.read(), content_type=content_type)
    except Exception:
        return HttpResponse(status=404)