from rest_framework import serializers
from .models import Item, Category


class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = '__all__'


class ItemSerializer(serializers.ModelSerializer):

    reporter_name = serializers.ReadOnlyField(
        source='reporter.username'
    )

    class Meta:
        model = Item
        fields = [
            'id',
            'reporter',
            'reporter_name',
            'category',
            'name',
            'description',
            'location',
            'date',
            'image',
            'item_type',
            'status',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'reporter',
            'status',
            'created_at',
        ]