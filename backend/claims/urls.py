from django.urls import path
from . import views

urlpatterns = [
    path('', views.claim_list, name='claim-list'),
    path('received/', views.received_claims, name='received-claims'),
    path('<int:pk>/review/', views.review_claim, name='review-claim'),
    path('<int:pk>/messages/', views.claim_messages, name='claim-messages'),
    path('<int:pk>/return/', views.mark_item_returned, name='mark-item-returned'),
]