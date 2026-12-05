from django.db import models
from django.contrib.auth.models import User
class Category(models.Model):
    name = models.CharField(max_length=100)
    def __str__(self):
        return self.name
class Item(models.Model):
    ITEM_TYPE = [
        ('LOST', 'Lost'),
        ('FOUND', 'Found'),
    ]
    STATUS = [
        ('OPEN', 'Open'),
        ('CLAIMED', 'Claimed'),
        ('CLOSED', 'Closed'),
    ]
    reporter = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True
    )
    name = models.CharField(max_length=200)
    description = models.TextField()
    location = models.CharField(max_length=200)
    date = models.DateField()
    image = models.ImageField(upload_to='items/', blank=True, null=True)

    item_type = models.CharField(
        max_length=10,
        choices=ITEM_TYPE
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS,
        default='OPEN'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.name