from rest_framework import serializers

from listings.models import FoodListing

from .models import Claim


class ClaimCreateSerializer(serializers.Serializer):
    listing = serializers.PrimaryKeyRelatedField(queryset=FoodListing.objects.all())
    pickup_time = serializers.DateTimeField(required=False, allow_null=True)


class ClaimSerializer(serializers.ModelSerializer):
    listing_title = serializers.CharField(source='listing.title', read_only=True)
    listing_address = serializers.CharField(source='listing.address', read_only=True)
    receiver_name = serializers.CharField(source='receiver.username', read_only=True)
    organization_name = serializers.CharField(source='receiver.organization_name', read_only=True)

    class Meta:
        model = Claim
        fields = [
            'id', 'listing', 'listing_title', 'listing_address',
            'receiver', 'receiver_name', 'organization_name',
            'status', 'pickup_time', 'claimed_at',
        ]
        read_only_fields = fields