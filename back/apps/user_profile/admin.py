# admin.py

from django.contrib import admin
from .models import UserProfile
from unfold.admin import ModelAdmin
@admin.register(UserProfile)
class UserProfileAdmin(ModelAdmin):
    list_display = (
        'user',
        'address_line_1',
        'city',
        'state_province_region',
        'country_region',
        'phone',
        'created_at',
    )
    search_fields = (
        'user__email',
        'user__first_name',
        'user__last_name',
        'address_line_1',
        'city',
        'phone',
    )
    list_filter = ('country_region', 'created_at', 'updated_at')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'updated_at')

    fieldsets = (
        (None, {
            'fields': ('user',)
        }),
        ('Address Information', {
            'fields': (
                'address_line_1',
                'address_line_2',
                'city',
                'state_province_region',
                'zipcode',
                'country_region',
            )
        }),
        ('Contact Information', {
            'fields': ('phone',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
