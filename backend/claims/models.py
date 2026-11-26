from django.conf import settings
from django.db import models


class Claim(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        APPROVED = 'approved', 'Approved'
        REJECTED = 'rejected', 'Rejected'
        COLLECTED = 'collected', 'Collected'

    listing = models.ForeignKey(
        'listings.FoodListing',
        on_delete=models.CASCADE,
        related_name='claims',
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='claims',
    )
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.PENDING,
    )
    pickup_time = models.DateTimeField(null=True, blank=True)
    claimed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['listing', 'receiver'],
                name='one_claim_per_receiver_per_listing',
            )
        ]

    def __str__(self):
        return f"Claim {self.id}: {self.receiver} -> {self.listing} ({self.status})"
    
# Create your models here.
