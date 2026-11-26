from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('FoodBridge', {'fields': ('role', 'phone', 'organization_name',
                                   'fssai_number', 'is_verified')}),
    )
    list_display = ('username', 'email', 'role', 'is_verified')
    list_filter = ('role', 'is_verified')
# Register your models here.
