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
    PublicBenefitSchema,
    Stats
)
from .models import StatsDaily, StatsMonthly, StatsYearly
from simulations.models import Benefit
from django.utils.translation import override
from .stats import append_stats
from functools import reduce


@method_decorator(csrf_exempt, name="dispatch")
class BaseStatsView(View):
    model = None
    schema = None
    order = []

    def get(self, request, *args, **kwargs):
        limit = int(request.GET.get("limit", 100))
        stats = self.get_stats(limit=limit)
        labels = [
            dict(
                code=benefit.code,
                name=benefit.title,
                enabled=benefit.enabled,
                categories=[category.name for category in benefit.categories.all()],
                organisation=(benefit.organisation and benefit.organisation.name)
                or None,
            )
            for benefit in Benefit.objects.all()
        ]
        return JsonResponse(StatsResponse(stats=stats, labels=labels, totals=self.get_total_stats()).dict())

    def get_queryset(self, queryset):
        return queryset.order_by(*self.order).all()

    def get_schema_params(self, instance):
        return dict()

    def get_stats(self, limit=100):
        instances = self.get_queryset(self.model.objects)[:limit]
        return [
            self.schema(**instance.stats.dict(), **self.get_schema_params(instance))
            for instance in instances
        ]

    def get_total_stats(self):
        all_yearly_stats = [instance.stats for instance in StatsYearly.objects.all()]
        initial = Stats()
        return reduce(lambda a, b: append_stats(a, b), all_yearly_stats, initial)



class StatsDailyView(BaseStatsView):
    model = StatsDaily
    schema = DailyStatsSchema
    order = ["-day"]

    def get_schema_params(self, instance):
        return dict(day=instance.day)


class StatsMonthlyView(BaseStatsView):
    model = StatsMonthly
    schema = MonthlyStatsSchema
    order = ["-year", "-month"]

    def get_schema_params(self, instance):
        return dict(month=instance.month, year=instance.year)


class StatsYearlyView(BaseStatsView):
    model = StatsYearly
    schema = YearlyStatsSchema
    order = ["-year"]

    def get_schema_params(self, instance):
        return dict(year=instance.year)


class PublicStatsView(StatsYearlyView):
    """
    This is the view in charge of managing public stats. Those which are read by the front-end.
    """

    schema = PublicStatsSchema

    def get(self, request, *args, **kwargs):
        stats = self.get_stats()
        total = sum(mesures.count for mesures in stats)
        benefits = list(Benefit.objects.filter(enabled=True).all())
        n_benefits = Benefit.objects.filter(enabled=True, secondary=False).count()
        with override(request.GET.get("lang", "ca")):
            benefits = [
                PublicBenefitSchema(code=benefit.code, title=benefit.title_i18n)
                for benefit in benefits
            ]
        return JsonResponse(
            PublicStatsResponse(
                stats=stats, total=total, benefits=n_benefits, benefits_list=benefits
            ).dict()
        )
