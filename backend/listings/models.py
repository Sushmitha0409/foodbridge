from django.conf import settings
from django.db import models


class FoodListing(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = 'available', 'Available'
        CLAIMED = 'claimed', 'Claimed'
        COLLECTED = 'collected', 'Collected'
        EXPIRED = 'expired', 'Expired'
        CANCELLED = 'cancelled', 'Cancelled'

    donor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='listings',
    )
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=50)
    quantity = models.PositiveIntegerField()
    unit = models.CharField(max_length=20)
    photo = models.ImageField(upload_to='food/', blank=True, null=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    address = models.CharField(max_length=255)
    available_from = models.DateTimeField()
    expires_at = models.DateTimeField()
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.AVAILABLE,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['status', 'expires_at']),
            models.Index(fields=['latitude', 'longitude']),
        ]
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.status})"
    
# Create your models here.
