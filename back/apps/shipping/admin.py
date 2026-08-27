from django.contrib import admin
from .models import Shipping
from unfold.admin import ModelAdmin

@admin.register(Shipping)
class ShippingAdmin(ModelAdmin):
    list_display = ('id', 'name', 'price', )
    list_display_links = ('name', )
    list_editable = ('price', )
    search_fields = ('name', )
    list_per_page = 25