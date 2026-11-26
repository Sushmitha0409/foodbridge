from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from listings.models import FoodListing
from users.permissions import IsDonor, IsReceiver, IsVerifiedReceiver

from .models import Claim
from .serializers import ClaimCreateSerializer, ClaimSerializer


class ClaimCreateView(generics.GenericAPIView):
    serializer_class = ClaimCreateSerializer
    permission_classes = [IsVerifiedReceiver]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        listing_id = serializer.validated_data['listing'].pk
        pickup_time = serializer.validated_data.get('pickup_time')

        with transaction.atomic():
            listing = FoodListing.objects.select_for_update().get(pk=listing_id)
            now = timezone.now()

            if listing.status != FoodListing.Status.AVAILABLE or listing.expires_at <= now:
                raise ValidationError({'detail': 'This listing is no longer available.'})

            if Claim.objects.filter(listing=listing, receiver=request.user).exists():
                raise ValidationError({'detail': 'You have already claimed this listing.'})

            if pickup_time and not (now < pickup_time <= listing.expires_at):
                raise ValidationError(
                    {'pickup_time': 'Pickup time must be in the future and before the listing expires.'}
                )

            claim = Claim.objects.create(
                listing=listing, receiver=request.user, pickup_time=pickup_time
            )

        return Response(ClaimSerializer(claim).data, status=status.HTTP_201_CREATED)


class MyClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    permission_classes = [IsReceiver]

    def get_queryset(self):
        return (
            Claim.objects.filter(receiver=self.request.user)
            .select_related('listing', 'receiver')
            .order_by('-claimed_at')
        )


class IncomingClaimsView(generics.ListAPIView):
    serializer_class = ClaimSerializer
    permission_classes = [IsDonor]

    def get_queryset(self):
        return (
            Claim.objects.filter(listing__donor=self.request.user)
            .select_related('listing', 'receiver')
            .order_by('-claimed_at')
        )


class ClaimActionView(APIView):
    permission_classes = [IsDonor]

    def post(self, request, pk, action):
        if action not in ('approve', 'reject', 'collect'):
            return Response({'detail': 'Unknown action.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            owned = get_object_or_404(Claim, pk=pk, listing__donor=request.user)
            listing = FoodListing.objects.select_for_update().get(pk=owned.listing_id)
            claim = Claim.objects.select_for_update().get(pk=pk)

            if action == 'approve':
                if claim.status != Claim.Status.PENDING:
                    raise ValidationError({'detail': 'Only pending claims can be approved.'})
                if listing.status != FoodListing.Status.AVAILABLE or listing.expires_at <= timezone.now():
                    raise ValidationError({'detail': 'This listing is no longer available.'})

                claim.status = Claim.Status.APPROVED
                claim.save(update_fields=['status'])
                listing.status = FoodListing.Status.CLAIMED
                listing.save(update_fields=['status'])
                Claim.objects.filter(listing=listing, status=Claim.Status.PENDING).exclude(
                    pk=claim.pk
                ).update(status=Claim.Status.REJECTED)

            elif action == 'reject':
                if claim.status != Claim.Status.PENDING:
                    raise ValidationError({'detail': 'Only pending claims can be rejected.'})
                claim.status = Claim.Status.REJECTED
                claim.save(update_fields=['status'])

            else:
                if claim.status != Claim.Status.APPROVED:
                    raise ValidationError({'detail': 'Only approved claims can be collected.'})
                claim.status = Claim.Status.COLLECTED
                claim.save(update_fields=['status'])
                listing.status = FoodListing.Status.COLLECTED
                listing.save(update_fields=['status'])

        return Response(ClaimSerializer(claim).data)

# Create your views here.
