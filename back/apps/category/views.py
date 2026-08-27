from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import permissions
from django.http import Http404
from .models import Category
from apps.utils.pagination import MediumSetPagination
from .serializers import CategorySerializer
class CategoriesView(APIView):
    permission_classes = (permissions.IsAuthenticated, )
    def get_object(self, pk):
        try:
            return Category.objects.get(pk=pk)
        except Category.DoesNotExist:
            raise Http404

    def get(self, request, *args, **kwargs):
        if 'pk' in kwargs:
            category = self.get_object(kwargs['pk'])
            serializer = CategorySerializer(category)
            return Response(serializer.data)
        else:
            categories = Category.objects.all()
            paginator = MediumSetPagination()
            result_page = paginator.paginate_queryset(categories, request)
            serializer = CategorySerializer(result_page, many=True)
            return paginator.get_paginated_response(serializer.data)

    def post(self, request, *args, **kwargs):
        serializer = CategorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, *args, **kwargs):
        category = self.get_object(kwargs['pk'])
        serializer = CategorySerializer(category, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        category = self.get_object(kwargs['pk'])
        # Las subcategorías se borran en cascada (Category.parent -> on_delete=CASCADE),
        # así que se avisa de cuántas caen con ella.
        children = category.children.count()
        name = category.name
        category.delete()
        return Response(
            {'success': f'Categoría "{name}" eliminada', 'deleted_children': children},
            status=status.HTTP_200_OK
        )

class MainCategoriesView(APIView):
    permission_classes = (permissions.IsAuthenticated, )
    def get(self, request, format=None):
        main_categories = Category.objects.filter(parent__isnull=True)
        serializer = CategorySerializer(main_categories, many=True)
        return Response({'main_categories': serializer.data}, status=status.HTTP_200_OK)


class ListCategoriesView(APIView):
    permission_classes = (permissions.AllowAny, )

    def get(self, request, format=None):
        if Category.objects.all().exists():
            categories = Category.objects.all()

            result = []

            for category in categories:
                if not category.parent:
                    item = {}
                    item['id'] = category.id
                    item['name'] = category.name
                    
                    item['sub_categories'] = []
                    for cat in categories:
                        sub_item = {}
                        if cat.parent and cat.parent.id == category.id:
                            sub_item['id'] = cat.id
                            sub_item['name'] = cat.name
                            sub_item['sub_categories'] = []

                            item['sub_categories'].append(sub_item)
                    result.append(item)
            return Response({'categories': result}, status=status.HTTP_200_OK)
        else:
            return Response({'error': 'No categories found'}, status=status.HTTP_404_NOT_FOUND)