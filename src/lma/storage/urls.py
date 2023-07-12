from django.urls import path
from . import views


urlpatterns = [
    path("", views.StoreView.as_view(), name="store"),
    path("<simulation_id>", views.StoreView.as_view(), name="recover"),
]
