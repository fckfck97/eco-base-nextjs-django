from django.db import models
from datetime import datetime
from apps.category.models import Category
import uuid
import os
from django.conf import settings
import shutil
from django.db.models.signals import post_delete
from django.dispatch import receiver

def product_image_upload_path(instance, filename):
    """
    Genera la ruta de subida para cada imagen asociada a un producto.
    Se organiza en: categories/<nombre_categoria>/<nombre_producto>/gallery/<filename>
    """
    category_name = instance.product.category.name.replace(" ", "_").lower()
    product_name = instance.product.name.replace(" ", "_").lower()
    return os.path.join("categories", category_name, product_name, "gallery", filename)

class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField()
    price = models.DecimalField(max_digits=6, decimal_places=2)
    compare_price = models.DecimalField(max_digits=6, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=0)
    sold = models.IntegerField(default=0)
    active = models.BooleanField(default=False)
    date_created = models.DateTimeField(default=datetime.now)
    date_updated = models.DateTimeField(default=datetime.now)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Producto'
        verbose_name_plural = 'Productos'
        ordering = ['-date_created']
        
    def get_thumbnail(self):
      first_image = self.images.first()
      if first_image:
        return first_image.image.url
      return ''
      
    def save(self, *args, **kwargs):
        """
        Al guardar el producto, se comprueba si su nombre o categoría han cambiado;
        en ese caso se renombra la carpeta en la que se almacenan sus imágenes.
        """
        try:
            old_instance = Product.objects.get(pk=self.pk)
            old_category_name = old_instance.category.name.replace(" ", "_").lower()
            old_product_name = old_instance.name.replace(" ", "_").lower()
            new_category_name = self.category.name.replace(" ", "_").lower()
            new_product_name = self.name.replace(" ", "_").lower()
            
            old_path = os.path.join(settings.MEDIA_ROOT, "categories", old_category_name, old_product_name)
            new_path = os.path.join(settings.MEDIA_ROOT, "categories", new_category_name, new_product_name)
            
            if old_path != new_path and os.path.exists(old_path):
                rename_directory(old_path, new_path)
        except Product.DoesNotExist:
            # Si es un producto nuevo, no hay nada que renombrar.
            pass

        super().save(*args, **kwargs)

class ProductImage(models.Model):
    """
    Modelo para almacenar imágenes adicionales asociadas a un producto.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='images'
    )
    image = models.ImageField(upload_to=product_image_upload_path)
    date_created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Imagen para {self.product.name}"

@receiver(post_delete, sender=ProductImage)
def delete_product_image(sender, instance, **kwargs):
    """
    Al eliminar una instancia de ProductImage, se borra el archivo de imagen
    del sistema de archivos.
    """
    if instance.image:
        instance.image.delete(save=False)

def rename_directory(old_path, new_path):
    """
    Renombra la carpeta que contiene las imágenes del producto.
    """
    if os.path.exists(old_path):
        os.makedirs(os.path.dirname(new_path), exist_ok=True)
        shutil.move(old_path, new_path)
