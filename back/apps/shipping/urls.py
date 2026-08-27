from django.urls import path
from .views import GetShippingView,ShippingView

urlpatterns = [
    path('get-shipping-options', GetShippingView.as_view()),
    path('shipping/list/', ShippingView.as_view()),
    path('shipping/<uuid:pk>/', ShippingView.as_view()),
    path('shipping/create/', ShippingView.as_view()),
    path('shipping/update/<uuid:pk>/', ShippingView.as_view()),
    path('shipping/delete/<uuid:pk>/', ShippingView.as_view()),
]
