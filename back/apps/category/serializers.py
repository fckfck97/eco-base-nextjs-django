from .models import Category
from rest_framework import serializers

class CategorySerializer(serializers.ModelSerializer):
    parent_name = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'parent', 'parent_name', 'created_at', 'updated_at']

    def get_parent_name(self, obj):
        return obj.parent.name if obj.parent else None
