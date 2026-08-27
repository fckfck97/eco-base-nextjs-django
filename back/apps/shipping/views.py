from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .models import Shipping
from .serializers import ShippingSerializer
from apps.utils.pagination import MediumSetPagination
from django.http import Http404
class GetShippingView(APIView):
    permission_classes = (permissions.AllowAny, )

    def get(self, request, format=None):
        if Shipping.objects.all().exists():
            shipping_options = Shipping.objects.order_by('price').all()
            shipping_options = ShippingSerializer(shipping_options, many=True)

            return Response(
                {'shipping_options': shipping_options.data},
                status=status.HTTP_200_OK
            )
        else:
            return Response(
                {'error': 'No shipping options available'},
                status=status.HTTP_404_NOT_FOUND
            )
            

class ShippingView(APIView):
    permission_classes = (permissions.IsAuthenticated, )
    def get_object (self, pk):
        try:
            return Shipping.objects.get(pk=pk)
        except Shipping.DoesNotExist:
            raise Http404
        
    def get(self, request, *args, **kwargs):
        if 'pk' in kwargs:
            shipping = self.get_object(kwargs['pk'])
            serializer = ShippingSerializer(shipping)
            return Response(serializer.data)
        else:
            shipping = Shipping.objects.all().exists()
            if shipping:
                shipping = Shipping.objects.all()
                paginator = MediumSetPagination()
                result_page = paginator.paginate_queryset(shipping, request)
                serializer = ShippingSerializer(result_page, many=True)
                return paginator.get_paginated_response(serializer.data)
            
            return Response(
                {'error': 'No shipping options available'},
                status=status.HTTP_404_NOT_FOUND)
        
        
    def post(self, request, format=None):
        serializer = ShippingSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {'message': 'Shipping option added successfully'},
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
    def put(self, request, pk, format=None):
        shipping = self.get_object(pk)
        serializer = ShippingSerializer(shipping, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {'message': 'Shipping option updated successfully'},
                status=status.HTTP_200_OK
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk, format=None):
        shipping = self.get_object(pk)
        name = shipping.name
        shipping.delete()
        return Response(
            {'success': f'Opción de envío "{name}" eliminada'},
            status=status.HTTP_200_OK
        )
        