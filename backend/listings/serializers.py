from django.utils import timezone
from rest_framework import serializers

from .models import FoodListing


class FoodListingSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(source='donor.username', read_only=True)

    class Meta:
        model = FoodListing
        fields = [
            'id', 'donor', 'donor_name', 'title', 'description', 'category',
            'quantity', 'unit', 'photo', 'latitude', 'longitude', 'address',
            'available_from', 'expires_at', 'status', 'created_at',
        ]
        read_only_fields = ['donor', 'status', 'created_at']

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value

    def validate_latitude(self, value):
        if not -90 <= value <= 90:
            raise serializers.ValidationError("Latitude must be between -90 and 90.")
        return value

    def validate_longitude(self, value):
        if not -180 <= value <= 180:
            raise serializers.ValidationError("Longitude must be between -180 and 180.")
        return value

    def validate(self, attrs):
        available_from = attrs.get('available_from', getattr(self.instance, 'available_from', None))
        expires_at = attrs.get('expires_at', getattr(self.instance, 'expires_at', None))

        if 'expires_at' in attrs and expires_at <= timezone.now():
            raise serializers.ValidationError({"expires_at": "Expiry time must be in the future."})

        if available_from and expires_at and expires_at <= available_from:
            raise serializers.ValidationError({"expires_at": "Expiry must be after the available-from time."})

        return attrs