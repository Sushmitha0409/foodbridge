from django.urls import path

from .views import (
    ClaimActionView,
    ClaimCreateView,
    IncomingClaimsView,
    MyClaimsView,
)

urlpatterns = [
    path('', ClaimCreateView.as_view()),
    path('mine/', MyClaimsView.as_view()),
    path('incoming/', IncomingClaimsView.as_view()),
    path('<int:pk>/<str:action>/', ClaimActionView.as_view()),
]