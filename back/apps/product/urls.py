from django.urls import path

from .views import ProductDetailView, ListProductsView, ListSearchView, ListRelatedView, ListBySearchView,ProductsView

app_name="product"
urlpatterns = [
    path('product/<productId>', ProductDetailView.as_view()),
    path('get-products', ListProductsView.as_view()),
    path('search', ListSearchView.as_view()),
    path('related/<productId>', ListRelatedView.as_view()),
    path('by/search', ListBySearchView.as_view()),
    
    path('products/list/', ProductsView.as_view()),
    path('products/<uuid:pk>/', ProductsView.as_view()),
    path('products/create/', ProductsView.as_view()),
    path('products/update/<uuid:pk>/', ProductsView.as_view()),
    path('products/delete/<uuid:pk>/', ProductsView.as_view()),
]
