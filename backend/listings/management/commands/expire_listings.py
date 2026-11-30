from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from claims.models import Claim
from listings.models import FoodListing


class Command(BaseCommand):
    help = 'Mark listings past their expiry time as expired and reject their pending claims'

    def handle(self, *args, **options):
        now = timezone.now()

        with transaction.atomic():
            ids = list(
                FoodListing.objects.select_for_update()
                .filter(status=FoodListing.Status.AVAILABLE, expires_at__lte=now)
                .values_list('id', flat=True)
            )
            rejected = Claim.objects.filter(
                listing_id__in=ids, status=Claim.Status.PENDING
            ).update(status=Claim.Status.REJECTED)
            expired = FoodListing.objects.filter(id__in=ids).update(
                status=FoodListing.Status.EXPIRED
            )

        self.stdout.write(
            self.style.SUCCESS(f'Expired {expired} listings, rejected {rejected} pending claims')
        )