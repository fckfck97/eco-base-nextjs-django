from django.urls import path
from .views import ListOrdersView, ListOrderDetailView, OrderView

app_name="orders"

urlpatterns = [
    path('order/list', ListOrdersView.as_view()),
    path('order/<uuid:pk>/', ListOrderDetailView.as_view()),
    path('order/update/<uuid:pk>/', OrderView.as_view()),
    path('get-orders', ListOrdersView.as_view()),
    path('get-order/<transactionId>', ListOrderDetailView.as_view()),
]