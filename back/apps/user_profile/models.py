from django.db import models
from django.conf import settings
from apps.orders.countries import Countries
import uuid
import os
import shutil
from django.db.models.signals import post_delete
from django.dispatch import receiver

def user_profile_image_upload_path(instance, filename):
    user_email = instance.user.email.replace("@", "_").replace(".", "_")
    return os.path.join("profiles", user_email, filename)

class UserProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    photo = models.ImageField(upload_to=user_profile_image_upload_path, null=True, blank=True)
    address_line_1 = models.CharField(max_length=255, default='')
    address_line_2 = models.CharField(max_length=255, default='')
    city = models.CharField(max_length=255, default='')
    state_province_region = models.CharField(max_length=255, default='')
    zipcode = models.CharField(max_length=20, default='')
    phone = models.CharField(max_length=255, default='')
    country_region = models.CharField(
        max_length=255, choices=Countries.choices, default=Countries.Canada)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Perfil de usuario'
        verbose_name_plural = 'Perfiles de usuario'
        ordering = ['-created_at']
        
    def __str__(self):
        return f'{self.user.email} - {self.address_line_1}'
    
    def save(self, *args, **kwargs):
        try:
            this = UserProfile.objects.get(id=self.id)
            old_email = this.user.email.replace("@", "_").replace(".", "_")
            new_email = self.user.email.replace("@", "_").replace(".", "_")
            old_path = os.path.join("profiles", old_email)
            new_path = os.path.join("profiles", new_email)
            
            if old_email != new_email and os.path.exists(old_path):
                os.makedirs(os.path.dirname(new_path), exist_ok=True)
                shutil.move(old_path, new_path)
                
            if this.photo != self.photo and this.photo:
                this.photo.delete(save=False)
        except UserProfile.DoesNotExist:
            pass
        
        super().save(*args, **kwargs)

@receiver(post_delete, sender=UserProfile)
def delete_user_profile_photo(sender, instance, **kwargs):
    if instance.photo:
        instance.photo.delete(save=False)
