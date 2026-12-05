
from rest_framework import serializers
from .models import Claim, Message


class ClaimSerializer(serializers.ModelSerializer):
    claimant_name = serializers.CharField(
        source='claimant.username',
        read_only=True
    )

    item_name = serializers.CharField(
        source='item.name',
        read_only=True
    ) 
    

    item_status = serializers.CharField(
        source='item.status',
        read_only=True
    )

    class Meta:
        model = Claim
        fields = [
            'id',
            'item',
            'item_name',
            'item_status',
            'claimant',
            'claimant_name',
            'message',
            'status',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'claimant',
            'status',
            'created_at'
        ]


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.ReadOnlyField(
        source='sender.username'
    )

    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = [
            'id',
            'claim',
            'sender',
            'sender_name',
            'content',
            'created_at',
            'is_mine'
        ]

        read_only_fields = [
            'id',
            'claim',
            'sender',
            'created_at',
            'is_mine'
        ]

    def get_is_mine(self, obj):
        request = self.context.get('request')
        return bool(request and obj.sender_id == request.user.id)
