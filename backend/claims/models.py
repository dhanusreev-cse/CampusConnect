from django.db import models
from django.contrib.auth.models import User
from items.models import Item


class Claim(models.Model):

    CLAIM_STATUS = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        
    ]

    item = models.ForeignKey(
        Item,
        on_delete=models.CASCADE,
        related_name='claims'
    )

    claimant = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    message = models.TextField()

    status = models.CharField(
        max_length=10,
        choices=CLAIM_STATUS,
        default='PENDING'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.claimant.username} - {self.item.name}"

    
from django.db import models
from django.contrib.auth.models import User


class Message(models.Model):
    claim = models.ForeignKey(
        'Claim',
        on_delete=models.CASCADE,
        related_name='messages'
    )

    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_messages'
    )

    content = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Message from {self.sender.username}"
