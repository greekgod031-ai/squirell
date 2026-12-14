import urllib.request
from django.http import HttpResponse
from rest_framework import viewsets
from .models import Vehicle
from .serializers import VehicleSerializer


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer

    def get_queryset(self):
        # N+1 query problem solve karne ke liye prefetch_related
        queryset = Vehicle.objects.all().order_by('-id')
        if hasattr(Vehicle, 'images'):
            queryset = queryset.prefetch_related('images')

        # Query parameters ke hisaab se fast filtering
        condition = self.request.query_params.get('condition')
        fuel_type = self.request.query_params.get('fuel_type')
        limit = self.request.query_params.get('limit')

        if condition:
            queryset = queryset.filter(condition=condition.upper())
        if fuel_type:
            queryset = queryset.filter(fuel_type=fuel_type.upper())

        if limit:
            try:
                queryset = queryset[:int(limit)]
            except ValueError:
                pass

        return queryset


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