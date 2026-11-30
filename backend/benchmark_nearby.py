import random
import time
from datetime import timedelta

from django.utils import timezone

from listings.models import FoodListing
from listings.utils import bounding_box, haversine
from users.models import User

random.seed(42)
donor = User.objects.get(username='donor1')
LAT, LNG, RADIUS = 17.4435, 78.3772, 5
SIZES = [1000, 10000, 50000]
RUNS = 5


def make_rows(n):
    now = timezone.now()
    return [
        FoodListing(
            donor=donor, title='[Bench] item', category='Cooked food',
            quantity=1, unit='plates',
            latitude=round(random.uniform(17.2, 17.7), 6),
            longitude=round(random.uniform(78.2, 78.7), 6),
            address='Benchmark',
            available_from=now - timedelta(hours=1),
            expires_at=now + timedelta(days=1),
        )
        for _ in range(n)
    ]


def with_box():
    min_lat, max_lat, min_lng, max_lng = bounding_box(LAT, LNG, RADIUS)
    queryset = FoodListing.objects.filter(
        status=FoodListing.Status.AVAILABLE,
        expires_at__gt=timezone.now(),
        latitude__range=(min_lat, max_lat),
        longitude__range=(min_lng, max_lng),
    )
    return [
        row for row in queryset
        if haversine(LAT, LNG, float(row.latitude), float(row.longitude)) <= RADIUS
    ]


def without_box():
    queryset = FoodListing.objects.filter(
        status=FoodListing.Status.AVAILABLE,
        expires_at__gt=timezone.now(),
    )
    return [
        row for row in queryset
        if haversine(LAT, LNG, float(row.latitude), float(row.longitude)) <= RADIUS
    ]


def average_ms(function):
    times = []
    result = []
    for _ in range(RUNS):
        start = time.perf_counter()
        result = function()
        times.append((time.perf_counter() - start) * 1000)
    return len(result), sum(times) / len(times)


print('Listings | Found | No bounding box (ms) | With bounding box (ms)')
try:
    for size in SIZES:
        FoodListing.objects.filter(title__startswith='[Bench]').delete()
        FoodListing.objects.bulk_create(make_rows(size), batch_size=1000)
        found_a, slow = average_ms(without_box)
        found_b, fast = average_ms(with_box)
        assert found_a == found_b
        print(f'{size:>8} | {found_b:>5} | {slow:>20.1f} | {fast:>22.1f}')
finally:
    FoodListing.objects.filter(title__startswith='[Bench]').delete()
    print('Benchmark rows removed.')