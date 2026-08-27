from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status

from apps.product.models import Product
from apps.product.serializers import ProductSerializer,ProductCategorySerializer
from apps.category.models import Category
from django.http import Http404
from django.db.models import Q
from apps.utils.pagination import MediumSetPagination

class ProductsView(APIView):
    permission_classes = (permissions.IsAuthenticated, )
    def get_object(self, pk):
        try:
            return Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            raise Http404
    
    def get(self,request,*args,**kwargs):
        if 'pk' in kwargs:
            product = self.get_object(kwargs['pk'])
            serializer = ProductSerializer(product)
            return Response({'product':serializer.data})
        else:
            products = Product.objects.all()
            paginator = MediumSetPagination()
            result_page = paginator.paginate_queryset(products,request)
            serializer = ProductCategorySerializer(result_page,many=True)
            return paginator.get_paginated_response(serializer.data)
    
    def post(self,request,*args,**kwargs):
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=status.HTTP_201_CREATED)
        return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request, *args, **kwargs):
        product = self.get_object(kwargs['pk'])
        serializer = ProductSerializer(product, data=request.data, partial=True)  # Allow partial updates
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, *args, **kwargs):
        product = self.get_object(kwargs['pk'])
        name = product.name
        product.delete()
        return Response(
            {'success': f'Producto "{name}" eliminado'},
            status=status.HTTP_200_OK
        )

class ProductDetailView(APIView):
    permission_classes = (permissions.AllowAny, )

    def get(self, request, productId, format=None):
        try:
            product_id=productId
        except:
            return Response(
                {'error': 'Product ID must be an integer'},
                status=status.HTTP_404_NOT_FOUND)
        
        if Product.objects.filter(id=product_id).exists():
            product = Product.objects.get(id=product_id,active=True)

            product = ProductSerializer(product)

            return Response({'product': product.data}, status=status.HTTP_200_OK)
        else:
            return Response(
                {'error': 'Product with this ID does not exist'},
                status=status.HTTP_404_NOT_FOUND)


class ListProductsView(APIView):
    permission_classes = (permissions.AllowAny, )

    def get(self, request, format=None):
        sortBy = request.query_params.get('sortBy')

        if not (sortBy == 'date_created' or sortBy == 'price' or sortBy == 'sold' or sortBy == 'name'):
            sortBy = 'date_created'
        
        order = request.query_params.get('order')
        limit = request.query_params.get('limit')

        # 'null'/'undefined' llegan como texto cuando el cliente no fija el
        # limite; se tratan igual que ausencia de parametro.
        if not limit or limit in ('null', 'undefined'):
            limit = 6

        try:
            limit = int(limit)
        except (TypeError, ValueError):
            return Response(
                {'error': 'Limit must be an integer'},
                status=status.HTTP_400_BAD_REQUEST)

        if limit <= 0:
            limit = 6
        products = Product.objects.filter(active=True)
        if order == 'desc':
            sortBy = '-' + sortBy
            products = products.order_by(sortBy)[:int(limit)]
        elif order == 'asc':
            products = products.order_by(sortBy)[:int(limit)]
        else:
            products = products.order_by(sortBy)[:int(limit)]

        
        products = ProductSerializer(products, many=True)

        if products:
            return Response({'products': products.data}, status=status.HTTP_200_OK)
        else:
            return Response(
                {'error': 'No products to list'},
                status=status.HTTP_404_NOT_FOUND)


class ListSearchView(APIView):
    permission_classes = (permissions.AllowAny, )

    def post(self, request, format=None):
        data = self.request.data

        try:
            category_id = data['category_id']
        except:
            return Response(
                {'error': 'Category ID must be an integer'},
                status=status.HTTP_404_NOT_FOUND)

        search = data['search']

        # Chequear si algo input ocurrio en la busqueda
        if len(search) == 0:
            # mostrar todos los productos si no hay input en la busqueda
            search_results = Product.objects.order_by('-date_created').filter(active=True)
        else:
            # Si hay criterio de busqueda, filtramos con dicho criterio usando Q
            search_results = Product.objects.filter(
                Q(description__icontains=search) | Q(name__icontains=search) , active=True
            )

        if str(category_id) == '0':
            search_results = ProductSerializer(search_results, many=True)
            return Response(
                {'search_products': search_results.data},
                status=status.HTTP_200_OK)
        

        # revisar si existe categoria
        if not Category.objects.filter(id=category_id).exists():
            return Response(
                {'error': 'Category not found'},
                status=status.HTTP_404_NOT_FOUND)

        category = Category.objects.get(id=category_id)

        # si la categoria tiene apdre, fitlrar solo por la categoria y no el padre tambien
        if category.parent:
            search_results = search_results.order_by(
                '-date_created'
            ).filter(category=category)
        
        else:
            # si esta categoria padre no tiene hijjos, filtrar solo la categoria
            if not Category.objects.filter(parent=category).exists():
                search_results = search_results.order_by(
                    '-date_created'
                ).filter(category=category)
        
            else:
                categories = Category.objects.filter(parent=category)
                filtered_categories = [category]

                for cat in categories:
                    filtered_categories.append(cat)
                
                filtered_categories = tuple(filtered_categories)

                search_results = search_results.order_by(
                    '-date_created'
                ).filter(category__in=filtered_categories)
        
        search_results = ProductSerializer(search_results, many=True)
        return Response({'search_products': search_results.data}, status=status.HTTP_200_OK)


class ListRelatedView(APIView):
    permission_classes = (permissions.AllowAny, )

    def get(self, request, productId, format=None):
        try:
            product_id = productId
        except:
            return Response(
                {'error': 'Product ID must be an integer'},
                status=status.HTTP_404_NOT_FOUND)
        
        # Existe product id
        if not Product.objects.filter(id=product_id,active=True).exists():
            return Response(
                {'error': 'Product with this product ID does not exist'},
                status=status.HTTP_404_NOT_FOUND)
            
        category = Product.objects.get(id=product_id,active=True).category

        if Product.objects.filter(category=category,active=True).exists():
            # Si la categoria tiene padrem filtrar solo por la categoria y no el padre tambien
            if category.parent:
                related_products = Product.objects.order_by(
                    '-sold'
                ).filter(category=category,active=True)
            else:
                if not Category.objects.filter(parent=category).exists():
                    related_products = Product.objects.order_by(
                        '-sold'
                    ).filter(category=category,active=True)
                
                else:
                    categories = Category.objects.filter(parent=category)
                    filtered_categories = [category]

                    for cat in categories:
                        filtered_categories.append(cat)

                    filtered_categories = tuple(filtered_categories)
                    related_products = Product.objects.order_by(
                        '-sold'
                    ).filter(category__in=filtered_categories,active=True)
                
            #Excluir producto que estamos viendo
            related_products = related_products.exclude(id=product_id)
            related_products = ProductSerializer(related_products, many=True)

            if len(related_products.data) > 3:
                return Response(
                    {'related_products': related_products.data[:3]},
                    status=status.HTTP_200_OK)
            elif len(related_products.data) > 0:
                return Response(
                    {'related_products': related_products.data},
                    status=status.HTTP_200_OK)
            else:
                return Response(
                    {'error': 'No related products found'},
                    status=status.HTTP_200_OK)
            
        else:
            return Response(
                {'error': 'No related products found'},
                status=status.HTTP_200_OK)


class ListBySearchView(APIView):
    permission_classes = (permissions.AllowAny, )

    def post(self, request, format=None):
        data = self.request.data

        try:
            category_id = data.get('category_id', "0")
            if category_id != "0":
                try:
                    category_id = category_id
                except ValueError:
                    return Response(
                        {'error': 'Invalid category ID. Must be a valid UUID or 0.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            else:
                category_id = 0
        except KeyError:
            return Response(
                {'error': 'Category ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        price_range = data.get('price_range', "Todos")
        sort_by = data.get('sort_by', 'date_created')
        order = data.get('order', 'asc')

        if sort_by not in ['date_created', 'price', 'sold', 'name']:
            sort_by = 'date_created'

        # Si category_id es 0, filtrar todas las categorías
        if category_id == 0:
            product_results = Product.objects.filter(active=True)
        elif not Category.objects.filter(id=category_id).exists():
            return Response(
                {'error': 'This category does not exist'},
                status=status.HTTP_404_NOT_FOUND
            )
        else:
            category = Category.objects.get(id=category_id)
            if category.parent:
                # Filtrar por la categoría específica
                product_results = Product.objects.filter(category=category, active=True)
            else:
                # Incluir subcategorías si existen
                subcategories = Category.objects.filter(parent=category)
                product_results = Product.objects.filter(
                    category__in=[category, *subcategories], active=True
                )

        # Filtrar por rango de precios
        if price_range in ('1K - 19K', '$1 – $19'):
            product_results = product_results.filter(price__gte=1, price__lt=20)
        elif price_range in ('20K - 39K', '$20 – $39'):
            product_results = product_results.filter(price__gte=20, price__lt=40)
        elif price_range in ('40K - 59K', '$40 – $59'):
            product_results = product_results.filter(price__gte=40, price__lt=60)
        elif price_range in ('60K - 79K', '$60 – $79'):
            product_results = product_results.filter(price__gte=60, price__lt=80)
        elif price_range in ('Mas de 80K', 'Más de $80'):
            product_results = product_results.filter(price__gte=80)

        # Ordenar productos
        if order == 'desc':
            sort_by = '-' + sort_by
        product_results = product_results.order_by(sort_by)

        # Serializar resultados
        serialized_products = ProductSerializer(product_results, many=True)

        if serialized_products.data:
            return Response(
                {'filtered_products': serialized_products.data},
                status=status.HTTP_200_OK
            )
        else:
            return Response(
                {'error': 'No products found'},
                status=status.HTTP_200_OK
            )
