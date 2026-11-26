from django.urls import path

from .views import (
    ListingDetailView,
    ListingListCreateView,
    MyListingsView,
    NearbyListingsView,
)

urlpatterns = [
    path('', ListingListCreateView.as_view()),
    path('nearby/', NearbyListingsView.as_view()),
    path('mine/', MyListingsView.as_view()),
    path('<int:pk>/', ListingDetailView.as_view()),
]