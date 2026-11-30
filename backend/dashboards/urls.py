from django.urls import path

from .views import AdminStatsView, ReceiversListView, VerifyReceiverView

urlpatterns = [
    path('stats/', AdminStatsView.as_view()),
    path('receivers/', ReceiversListView.as_view()),
    path('receivers/<int:pk>/<str:action>/', VerifyReceiverView.as_view()),
]