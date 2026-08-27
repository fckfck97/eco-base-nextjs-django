from rest_framework import serializers
from .models import Product, ProductImage
from apps.category.serializers import CategorySerializer


class ProductRatingMixin:
    @staticmethod
    def _rating_stats(obj):
        if not hasattr(obj, '_rating_stats_cache'):
            ratings = list(obj.review_set.values_list('rating', flat=True))
            obj._rating_stats_cache = {
                'count': len(ratings),
                'average': round(
                    sum(float(rating) for rating in ratings) / len(ratings), 1
                ) if ratings else 0,
            }
        return obj._rating_stats_cache

    def get_average_rating(self, obj):
        return self._rating_stats(obj)['average']

    def get_review_count(self, obj):
        return self._rating_stats(obj)['count']

class ProductCategorySerializer(ProductRatingMixin, serializers.ModelSerializer):
    category = CategorySerializer()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    class Meta:
        model = Product
        fields = [
            'id',
            'name',

            'description',
            'price',
            'compare_price',
            'category',
            'quantity',
            'sold',
            'date_created',
            'get_thumbnail',
            'active',
            'average_rating',
            'review_count',
        ]
class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'date_created']

class ProductSerializer(ProductRatingMixin, serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)  # 'images' es el related_name definido en el modelo ProductImage
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'description',
            'price',
            'compare_price',
            'category',
            'quantity',
            'sold',
            'date_created',
            'get_thumbnail',
            'active',
            'images',
            'average_rating',
            'review_count',
        ]

    def get_get_thumbnail(self, obj):
        request = self.context.get('request')
        if obj.get_thumbnail() and request:
            return request.build_absolute_uri(obj.get_thumbnail())
        return None
