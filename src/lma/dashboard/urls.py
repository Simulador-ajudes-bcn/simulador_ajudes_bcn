from django.urls import path
from . import views


urlpatterns = [
    path("stats/daily/", views.StatsDailyView.as_view(), name="daily_stats"),
    path("stats/monthly/", views.StatsMonthlyView.as_view(), name="monthly_stats"),
    path("stats/yearly/", views.StatsYearlyView.as_view(), name="yearly_stats"),
    path("stats/total/", views.StatsTotalsView.as_view(), name="totals_stats"),
    path("benefits/", views.BenefitsView.as_view(), name="benefits"),
    path(
        "benefits/daily/", views.BenefitsDailyStatsView.as_view(), name="daily_benefits"
    ),
    path(
        "benefits/monthly/",
        views.BenefitsMonthlyStatsView.as_view(),
        name="monthly_benefits",
    ),
    path(
        "benefits/yearly/",
        views.BenefitsYearlyStatsView.as_view(),
        name="yearly_benefits",
    ),
    path("benefits/categories/", views.CategoriesView.as_view(), name="categories"),
    path(
        "stats/recalculate/",
        views.RecalculateStatsView.as_view(),
        name="recalculate_stats",
    ),
]
