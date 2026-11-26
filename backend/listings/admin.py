from django.contrib import admin
from .models import FoodListing


@admin.register(FoodListing)
class FoodListingAdmin(admin.ModelAdmin):
    list_display = ('title', 'donor', 'status', 'expires_at')
    list_filter = ('status', 'category')

# Register your models here.
