from django.urls import path
from .views import google_auth_callback

urlpatterns = [
    path('google/<str:backend>/', google_auth_callback, name='google_auth_callback'),
]
