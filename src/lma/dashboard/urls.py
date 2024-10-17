from django.urls import path
from . import views


urlpatterns = [
    path("stats/daily/", views.StatsDailyView.as_view(), name="daily_stats"),
    path("stats/monthly/", views.StatsMonthlyView.as_view(), name="monthly_stats"),
    path("stats/yearly/", views.StatsYearlyView.as_view(), name="yearly_stats"),
    path(
        "stats/recalculate/",
        views.RecalculateStatsView.as_view(),
        name="recalculate_stats",
    ),
]
