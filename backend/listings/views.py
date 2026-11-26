from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from users.permissions import IsDonor

from .models import FoodListing
from .permissions import IsListingOwner
from .serializers import FoodListingSerializer
from .utils import bounding_box, haversine


class ListingListCreateView(generics.ListCreateAPIView):
    serializer_class = FoodListingSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsDonor()]
        return [IsAuthenticated()]

    def get_queryset(self):
        return FoodListing.objects.filter(
            status=FoodListing.Status.AVAILABLE,
            expires_at__gt=timezone.now(),
        ).select_related('donor')

    def perform_create(self, serializer):
        serializer.save(donor=self.request.user)


class ListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = FoodListing.objects.select_related('donor')
    serializer_class = FoodListingSerializer

    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [IsAuthenticated()]
        return [IsDonor(), IsListingOwner()]

    def perform_destroy(self, instance):
        instance.status = FoodListing.Status.CANCELLED
        instance.save(update_fields=['status'])


class MyListingsView(generics.ListAPIView):
    serializer_class = FoodListingSerializer
    permission_classes = [IsDonor]

    def get_queryset(self):
        return FoodListing.objects.filter(donor=self.request.user)


class NearbyListingsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            lat = float(request.query_params['lat'])
            lng = float(request.query_params['lng'])
            radius = float(request.query_params.get('radius', 5))
        except (KeyError, ValueError):
            return Response(
                {'detail': 'lat and lng are required and must be numbers.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not (-90 <= lat <= 90 and -180 <= lng <= 180):
            return Response(
                {'detail': 'lat must be -90 to 90 and lng must be -180 to 180.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not (0 < radius <= 100):
            return Response(
                {'detail': 'radius must be more than 0 and at most 100 km.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        min_lat, max_lat, min_lng, max_lng = bounding_box(lat, lng, radius)

        candidates = FoodListing.objects.filter(
            status=FoodListing.Status.AVAILABLE,
            expires_at__gt=timezone.now(),
            latitude__range=(min_lat, max_lat),
            longitude__range=(min_lng, max_lng),
        ).select_related('donor')

        results = []
        for listing in candidates:
            distance = haversine(lat, lng, float(listing.latitude), float(listing.longitude))
            if distance <= radius:
                results.append((distance, listing))

        results.sort(key=lambda pair: pair[0])

        data = []
        for distance, listing in results:
            item = dict(FoodListingSerializer(listing, context={'request': request}).data)
            item['distance_km'] = round(distance, 2)
            data.append(item)

        return Response(data)
# Create your views here.
