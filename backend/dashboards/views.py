from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from claims.models import Claim
from listings.models import FoodListing
from users.models import User
from users.permissions import IsAdminRole
from users.serializers import UserSerializer


class AdminStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        listings = FoodListing.objects.all()
        claims = Claim.objects.all()

        listings_by_status = {
            row['status']: row['total']
            for row in listings.values('status').annotate(total=Count('id'))
        }
        claims_by_status = {
            row['status']: row['total']
            for row in claims.values('status').annotate(total=Count('id'))
        }

        data = {
            'total_listings': listings.count(),
            'listings_by_status': listings_by_status,
            'available_now': listings.filter(
                status=FoodListing.Status.AVAILABLE,
                expires_at__gt=timezone.now(),
            ).count(),
            'total_quantity_collected': listings.filter(
                status=FoodListing.Status.COLLECTED
            ).aggregate(total=Sum('quantity'))['total'] or 0,
            'active_donors': listings.values('donor').distinct().count(),
            'verified_receivers': User.objects.filter(
                role=User.Role.RECEIVER, is_verified=True
            ).count(),
            'pending_receiver_verifications': User.objects.filter(
                role=User.Role.RECEIVER, is_verified=False
            ).count(),
            'claims_by_status': claims_by_status,
        }
        return Response(data)


class ReceiversListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        queryset = User.objects.filter(role=User.Role.RECEIVER).order_by('id')
        verified = self.request.query_params.get('verified')
        if verified == 'true':
            queryset = queryset.filter(is_verified=True)
        elif verified == 'false':
            queryset = queryset.filter(is_verified=False)
        return queryset


class VerifyReceiverView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk, action):
        if action not in ('verify', 'unverify'):
            return Response({'detail': 'Unknown action.'}, status=status.HTTP_400_BAD_REQUEST)

        user = get_object_or_404(User, pk=pk, role=User.Role.RECEIVER)
        user.is_verified = action == 'verify'
        user.save(update_fields=['is_verified'])
        return Response(UserSerializer(user).data)
# Create your views here.
