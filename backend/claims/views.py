
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from .models import Claim, Message
from .serializers import ClaimSerializer, MessageSerializer
from items.models import Item


# Submit a claim and display the logged-in user's claims
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def claim_list(request):

    if request.method == 'GET':
        claims = Claim.objects.filter(
            claimant=request.user
        ).select_related(
            'item', 'claimant'
        ).order_by('-created_at')

        serializer = ClaimSerializer(claims, many=True)
        return Response(serializer.data)

    item = get_object_or_404(
        Item,
        id=request.data.get('item')
    )

    if item.item_type != 'FOUND' or item.status != 'OPEN':
        return Response(
            {'error': 'Item is not available for claiming.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if item.reporter == request.user:
        return Response(
            {'error': 'You cannot claim your own item.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if Claim.objects.filter(
        item=item,
        claimant=request.user
    ).exists():
        return Response(
            {'error': 'You already claimed this item.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer = ClaimSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(claimant=request.user)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Finder reviews claims
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def review_claim(request, pk):

    claim = get_object_or_404(Claim, id=pk)

    if claim.item.reporter != request.user:
        return Response(
            {'error': 'Not authorized.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if claim.status != 'PENDING':
        return Response(
            {'error': 'Already reviewed.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    new_status = request.data.get('status')

    if new_status not in ['APPROVED', 'REJECTED']:
        return Response(
            {'error': 'Invalid status.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    claim.status = new_status
    claim.save()

    if new_status == 'APPROVED':
        claim.item.status = 'CLAIMED'
        claim.item.save()

        Claim.objects.filter(
            item=claim.item,
            status='PENDING'
        ).exclude(
            id=claim.id
        ).update(status='REJECTED')

    return Response(ClaimSerializer(claim).data)


# Display claims received by the finder
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def received_claims(request):

    claims = Claim.objects.filter(
        item__reporter=request.user
    ).select_related(
        'item', 'claimant'
    ).order_by('-created_at')

    serializer = ClaimSerializer(claims, many=True)
    return Response(serializer.data)


# Private chat between finder and approved claimant
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def claim_messages(request, pk):

    claim = get_object_or_404(Claim, id=pk)

    if (
        claim.status != 'APPROVED'
        or request.user not in [
            claim.item.reporter,
            claim.claimant
        ]
    ):
        return Response(
            {'error': 'You are not allowed to access this chat.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method == 'GET':

        messages = Message.objects.filter(
            claim=claim
        ).select_related('sender')

        serializer = MessageSerializer(
            messages,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)

    content = request.data.get('content', '').strip()

    if not content:
        return Response(
            {'error': 'Message cannot be empty.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    message = Message.objects.create(
        claim=claim,
        sender=request.user,
        content=content
    )

    serializer = MessageSerializer(
        message,
        context={'request': request}
    )

    return Response(
        serializer.data,
        status=status.HTTP_201_CREATED
    )


# Finder marks an approved item as returned
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def mark_item_returned(request, pk):

    claim = get_object_or_404(
        Claim.objects.select_related(
            'item', 'claimant'
        ),
        id=pk
    )

    if claim.item.reporter != request.user:
        return Response(
            {'error': 'Only the finder can mark this item as returned.'},
            status=status.HTTP_403_FORBIDDEN
        )

    if claim.status != 'APPROVED':
        return Response(
            {'error': 'Only approved claims can be marked as returned.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    found_item = claim.item

    # Close the FOUND report
    found_item.status = 'CLOSED'
    found_item.save()

    # Close matching LOST reports belonging to the claimant
    lost_items = Item.objects.filter(
        reporter=claim.claimant,
        item_type='LOST',
        name__iexact=found_item.name,
        status__in=['OPEN', 'CLAIMED']
    )

    updated_count = lost_items.update(
        status='CLOSED'
    )

    return Response({
        'message': 'Item successfully marked as returned.',
        'claim': ClaimSerializer(claim).data,
        'lost_items_updated': updated_count
    })
