from django.urls import path
from .views import ItemListCreateView, ItemDetailView, CategoryListView
from .views import MyReportsView

urlpatterns = [
    path('', ItemListCreateView.as_view(), name='item-list-create'),
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('my-reports/', MyReportsView.as_view(), name='my-reports'),
    path('<int:pk>/', ItemDetailView.as_view(), name='item-detail'),
]