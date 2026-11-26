from datetime import timedelta

from django.utils import timezone

from listings.models import FoodListing
from users.models import User

donor = User.objects.get(username='donor1')

FoodListing.objects.filter(title__startswith='[Demo]').delete()

places = [
    ('Madhapur', 17.4485, 78.3908),
    ('Gachibowli', 17.4401, 78.3489),
    ('Banjara Hills', 17.4156, 78.4347),
    ('Kukatpally', 17.4948, 78.3996),
    ('Secunderabad', 17.4399, 78.4983),
    ('Charminar', 17.3616, 78.4747),
    ('Uppal', 17.4058, 78.5591),
]

now = timezone.now()
for name, lat, lng in places:
    FoodListing.objects.create(
        donor=donor,
        title=f'[Demo] Food at {name}',
        description='Demo data for testing nearby search',
        category='Cooked food',
        quantity=10,
        unit='plates',
        latitude=lat,
        longitude=lng,
        address=f'{name}, Hyderabad',
        available_from=now - timedelta(hours=1),
        expires_at=now + timedelta(days=1),
    )

print('Created', FoodListing.objects.filter(title__startswith='[Demo]').count(), 'demo listings')