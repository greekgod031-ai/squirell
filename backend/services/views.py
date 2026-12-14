from rest_framework import generics, permissions
from .models import ServiceBooking
from .serializers import ServiceBookingSerializer

class ServiceBookingListCreateView(generics.ListCreateAPIView):
    queryset = ServiceBooking.objects.all().order_by('-created_at')
    serializer_class = ServiceBookingSerializer

    def get_permissions(self):
        # Koi bhi customer service book (POST) kar sakta hai
        if self.request.method == 'POST':
            return [permissions.AllowAny()]
        # Saari bookings ki list (GET) sirf Admin dekh sakta hai (customer privacy ke liye)
        return [permissions.IsAdminUser()]


class ServiceBookingDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ServiceBooking.objects.all()
    serializer_class = ServiceBookingSerializer
    permission_classes = [permissions.IsAdminUser]
