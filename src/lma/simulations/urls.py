from django.urls import path
from . import views
from django.contrib.admin.views.decorators import staff_member_required


urlpatterns = [
    path("simulation", views.SimulationsView.as_view(), name="calculate"),
    path(
        "simulation/<simulation_id>",
        views.RecoverSimulationView.as_view(),
        name="recover",
    ),
    path(
        "save_benefits",
        staff_member_required(views.SaveBenefitsView.as_view()),
        name="save_benefits",
    ),
    path(
        "report/<lang>/<simulation_id>",
        views.ReportSimulationView.as_view(),
        name="report_simulation",
    ),
]
