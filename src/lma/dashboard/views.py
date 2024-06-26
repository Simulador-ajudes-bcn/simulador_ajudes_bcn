from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.http.response import JsonResponse
from .schemas import (
    StatsResponse,
    DailyStatsSchema,
    MonthlyStatsSchema,
    YearlyStatsSchema,
    PublicStatsResponse,
    PublicStatsSchema,
)
from .models import StatsDaily, StatsMonthly, StatsYearly
from simulations.models import Benefit


@method_decorator(csrf_exempt, name="dispatch")
class StatsView(View):
    model = None
    schema = None

    def get(self, request, *args, **kwargs):
        stats = self.get_stats()
        labels = [
            dict(code=benefit.code, name=benefit.title)
            for benefit in Benefit.objects.all()
        ]
        return JsonResponse(StatsResponse(stats=stats, labels=labels).dict())

    def get_queryset(self, queryset):
        return queryset.all()

    def get_schema_params(self, instance):
        return dict()

    def get_stats(self):
        instances = self.get_queryset(self.model.objects)
        return [
            self.schema(**instance.stats.dict(), **self.get_schema_params(instance))
            for instance in instances
        ]


class StatsDailyView(StatsView):
    model = StatsDaily
    schema = DailyStatsSchema

    def get_schema_params(self, instance):
        return dict(day=instance.day)


class StatsMonthlyView(StatsView):
    model = StatsMonthly
    schema = MonthlyStatsSchema

    def get_schema_params(self, instance):
        return dict(month=instance.month, year=instance.year)


class StatsYearlyView(StatsView):
    model = StatsYearly
    schema = YearlyStatsSchema

    def get_schema_params(self, instance):
        return dict(year=instance.year)


class PublicStatsView(StatsYearlyView):
    schema = PublicStatsSchema

    def get(self, request, *args, **kwargs):
        stats = self.get_stats()
        total = sum(mesures.count for mesures in stats)
        return JsonResponse(
            PublicStatsResponse(
                stats=stats,
                total=total,
                benefits=Benefit.objects.filter(enabled=True, secondary=False).count(),
            ).dict()
        )
