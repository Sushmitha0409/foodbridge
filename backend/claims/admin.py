from django.contrib import admin
from .models import Claim


@admin.register(Claim)
class ClaimAdmin(admin.ModelAdmin):
    list_display = ('listing', 'receiver', 'status', 'claimed_at')
    list_filter = ('status',)
# Register your models here.
