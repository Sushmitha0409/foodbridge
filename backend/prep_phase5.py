from datetime import timedelta

from django.utils import timezone

from claims.models import Claim
from listings.models import FoodListing
from users.models import User


def make(username, role, verified):
    user, created = User.objects.get_or_create(
        username=username,
        defaults={'email': f'{username}@test.com', 'role': role},
    )
    if created:
        user.set_password('Test@1234')
    user.role = role
    user.is_verified = verified
    user.save()
    return user


make('admin1', 'admin', True)
donor1 = make('donor1', 'donor', False)
ngo1 = make('ngo1', 'receiver', True)
make('ngo3', 'receiver', False)

FoodListing.objects.filter(title='[Expiry test]').delete()

now = timezone.now()
listing = FoodListing.objects.create(
    donor=donor1,
    title='[Expiry test]',
    category='Cooked food',
    quantity=5,
    unit='plates',
    latitude=17.4435,
    longitude=78.3772,
    address='HITEC City, Hyderabad',
    available_from=now - timedelta(hours=3),
    expires_at=now - timedelta(hours=1),
)
Claim.objects.create(listing=listing, receiver=ngo1)

print('Phase 5 test data ready')