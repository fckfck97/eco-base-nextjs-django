from django.contrib import admin
from unfold.admin import ModelAdmin
from apps.product.models import Product, ProductImage

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1  # Número de formularios extra en el inline (puedes ajustarlo según lo necesites)
    fields = ('image',)
    # Si deseas mostrar una vista previa de la imagen, podrías definir un método y agregarlo a readonly_fields.
    # Por ejemplo:
    # readonly_fields = ('image_preview',)
    #
    # def image_preview(self, obj):
    #     if obj.image:
    #         return mark_safe(f'<img src="{obj.image.url}" width="150" />')
    #     return ""
    # image_preview.short_description = 'Vista previa'

@admin.register(Product)
class ProductAdmin(ModelAdmin):
    list_display = ('id', 'name', 'compare_price', 'price', 'quantity', 'sold', )
    list_display_links = ('id', 'name', )
    list_filter = ('category', )
    list_editable = ('compare_price', 'price', 'quantity', )
    search_fields = ('name', 'description', )
    list_per_page = 25
    inlines = [ProductImageInline]
