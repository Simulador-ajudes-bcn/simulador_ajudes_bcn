from django.urls import path
from . import views


urlpatterns = [
    path("simulation", views.StoreView.as_view(), name="store"),
    path("simulation/<simulation_id>", views.StoreView.as_view(), name="recover"),
]
