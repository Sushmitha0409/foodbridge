from datetime import timedelta

from decouple import config
from django.core.management.base import BaseCommand
from django.utils import timezone

from listings.models import FoodListing
from users.models import User

PLACES = [
    ('Veg biryani', 'Cooked food', 20, 'plates', 'Madhapur', 17.4485, 78.3908),
    ('Chapati and dal', 'Cooked food', 15, 'plates', 'Gachibowli', 17.4401, 78.3489),
    ('Bread loaves', 'Bakery', 30, 'pieces', 'Banjara Hills', 17.4156, 78.4347),
    ('Fruits and vegetables', 'Fruits and vegetables', 8, 'kg', 'Kukatpally', 17.4948, 78.3996),
    ('Packed snacks', 'Packaged food', 40, 'packets', 'Secunderabad', 17.4399, 78.4983),
    ('Curd rice', 'Cooked food', 25, 'plates', 'Charminar', 17.3616, 78.4747),
    ('Sweets from a function', 'Other', 12, 'kg', 'Uppal', 17.4058, 78.5591),
]


class Command(BaseCommand):
    help = 'Create demo accounts and demo listings (safe to run many times)'

    def add_arguments(self, parser):
        parser.add_argument('--days', type=int, default=7)
        parser.add_argument('--reset', action='store_true')

    def make_user(self, username, role, password, verified, organization=''):
        user, _ = User.objects.get_or_create(
            username=username,
            defaults={'email': f'{username}@example.com'},
        )
        user.role = role
        user.is_verified = verified
        user.organization_name = organization
        user.set_password(password)
        user.save()
        return user

    def handle(self, *args, **options):
        demo_password = config('DEMO_PASSWORD', default='')
        admin_password = config('ADMIN_PASSWORD', default='')

        if not demo_password:
            self.stdout.write('DEMO_PASSWORD is not set, skipping demo data.')
            return

        donor = self.make_user('donor_demo', User.Role.DONOR, demo_password, False, 'Demo Kitchen')
        self.make_user('ngo_demo', User.Role.RECEIVER, demo_password, True, 'Demo NGO Hyderabad')
        self.make_user('ngo_unverified', User.Role.RECEIVER, demo_password, False, 'Waiting NGO')

        if admin_password:
            self.make_user('admin_demo', User.Role.ADMIN, admin_password, True)

        now = timezone.now()
        available = FoodListing.objects.filter(
            donor=donor,
            status=FoodListing.Status.AVAILABLE,
            expires_at__gt=now,
        ).count()

        if not options['reset'] and available >= len(PLACES):
            self.stdout.write('Demo listings are still available, nothing to refresh.')
            return

        FoodListing.objects.filter(donor=donor).delete()
        for title, category, quantity, unit, area, lat, lng in PLACES:
            FoodListing.objects.create(
                donor=donor,
                title=title,
                category=category,
                quantity=quantity,
                unit=unit,
                latitude=lat,
                longitude=lng,
                address=f'{area}, Hyderabad',
                available_from=now - timedelta(hours=1),
                expires_at=now + timedelta(days=options['days']),
            )

        self.stdout.write(self.style.SUCCESS(f'Demo data ready: {len(PLACES)} listings.'))