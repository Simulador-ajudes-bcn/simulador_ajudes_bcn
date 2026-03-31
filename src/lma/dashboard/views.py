from django.views import View
from datetime import date
from calendar import monthrange
from django.http.response import JsonResponse
from . import schemas as sch
from .models import StatsDaily, StatsMonthly, StatsYearly
from simulations.models import Benefit
from django.utils.translation import override
from .stats import append_stats
from functools import reduce
from datetime import datetime, timedelta
from multiprocessing import Process
import subprocess
import os


class BaseStatsView(View):
    model = None
    schema = None
    order = []

    def get(self, request, *args, **kwargs):
        self.request = request
        fields = request.GET.get("fields")
        limit = (
            -1
            if fields and "limit" not in request.GET.keys()
            else int(request.GET.get("limit", 100))
        )
        to_dict_parameters = {}
        if fields:
            to_dict_parameters["include"] = set(fields.split(","))
        stats = self.get_stats(limit=limit)
        return self.get_response(stats)

    def get_dict_parameters(self):
        fields = self.request.GET.get("fields")
        dict_parameters = {}
        if fields:
            dict_parameters["include"] = set(fields.split(","))
        return dict_parameters

    def get_response(self, stats):
        dict_parameters = self.get_dict_parameters()
        return JsonResponse([s.dict(**dict_parameters) for s in stats], safe=False)

    def get_queryset(self, queryset):
        return queryset.order_by(*self.order).all()

    def get_schema_params(self, instance):
        return dict()

    def parse_instance(self, instance):
        return self.schema(**instance.stats.dict(), **self.get_schema_params(instance))

    def get_stats(self, limit=-1):
        queryset = self.get_queryset(self.model.objects)
        instances = queryset[:limit] if limit > 0 else queryset
        return [self.parse_instance(instance) for instance in instances]


class StatsDailyView(BaseStatsView):
    model = StatsDaily
    schema = sch.DailyStatsSchema
    order = ["-day"]

    def get_schema_params(self, instance):
        return dict(day=instance.day)


class StatsMonthlyView(BaseStatsView):
    model = StatsMonthly
    schema = sch.MonthlyStatsSchema
    order = ["-year", "-month"]

    def get_schema_params(self, instance):
        return dict(month=instance.month, year=instance.year)


class StatsYearlyView(BaseStatsView):
    model = StatsYearly
    schema = sch.YearlyStatsSchema
    order = ["-year"]

    def get_schema_params(self, instance):
        return dict(year=instance.year)


class StatsTotalsView(View):
    def get(self, request, *args, **kwargs):
        all_yearly_stats = [instance.stats for instance in StatsYearly.objects.all()]
        initial = sch.StatsSchema()
        stats = reduce(lambda a, b: append_stats(a, b), all_yearly_stats, initial)
        return JsonResponse(stats.dict())


class PublicStatsView(StatsYearlyView):
    """
    This is the view in charge of managing public stats. Those which are read by the front-end.
    """

    schema = sch.PublicStatsSchema

    def get_current_stats(self, request=None, current_language=None):
        stats = self.get_stats()
        total = sum(mesures.count for mesures in stats)
        benefits = list(Benefit.objects.filter(enabled=True).all())
        n_benefits = Benefit.objects.filter(enabled=True, secondary=False).count()
        lang = current_language or (request and request.GET.get("lang")) or "ca"
        with override(lang):
            benefits = [
                sch.PublicBenefitSchema(code=benefit.code, title=benefit.title_i18n)
                for benefit in benefits
            ]
        return sch.PublicStatsResponseSchema(
            stats=stats, total=total, benefits=n_benefits, benefits_list=benefits
        )

    def get(self, request, *args, **kwargs):
        stats = self.get_current_stats(request)
        return JsonResponse(stats.dict())


class RecalculateStatsView(View):
    @property
    def is_recalculating(self):
        now = datetime.now()
        if os.path.exists("recalculating_stats"):
            with open("recalculating_stats") as f:
                started_time = datetime.fromisoformat(f.read())
                return (started_time + timedelta(minutes=30)) > now, started_time
        return False, None

    @classmethod
    def recalculate(cls):
        try:
            with open("recalculating_stats", "w") as f:
                f.write(datetime.now().isoformat())
            # In this way we should not have problems with database
            process = subprocess.Popen(["python", "manage.py", "recalculatestats"])
            process.wait()
        except Exception:
            pass
        finally:
            os.remove("recalculating_stats")

    def get(self, request, *args, **kwargs):
        is_recalculating, date = self.is_recalculating
        if is_recalculating:
            return JsonResponse(
                dict(status=f"Already recalculating. {date.isoformat()}")
            )

        Process(target=RecalculateStatsView.recalculate).start()

        return JsonResponse(dict(status="Start recalculation"))


class GetBenefitsMixin:
    def get_benefits(self):
        return [
            sch.BenefitSchema(
                code=benefit.code,
                name=benefit.title,
                enabled=benefit.enabled,
                secondary=benefit.secondary,
                categories=(
                    benefit.page
                    and [category.name for category in benefit.page.tags.all()]
                )
                or [],
                organisation=(
                    benefit.page
                    and benefit.page.organization_manager
                    and benefit.page.organization_manager.name
                )
                or None,
            )
            for benefit in Benefit.objects.all()
        ]


class CategoriesView(GetBenefitsMixin, View):
    def get(self, request, *args, **kwargs):
        benefits = self.get_benefits()
        categories = [
            sch.BenefitCategorySchema(
                code=benefit.code, category=category, name=benefit.name
            )
            for benefit in benefits
            for category in benefit.categories
        ]
        return JsonResponse([category.dict() for category in categories], safe=False)


class BenefitsView(GetBenefitsMixin, View):
    def get(self, request, *args, **kwargs):
        benefits = self.get_benefits()
        return JsonResponse([benefit.dict() for benefit in benefits], safe=False)


class BenefitsMixinStatsView:
    schema = sch.StatsSchema

    def get_date(self, instance):
        return date.today()

    def parse_instance(self, instance):
        stats = super().parse_instance(instance)
        return [
            sch.BenefitsStatsSchema(
                date=self.get_date(instance), benefit=key, count=value
            )
            for key, value in stats.benefits.items()
        ]

    def get_stats(self, limit=-1):
        stats_lists = super().get_stats(limit)
        return [stat for stats in stats_lists for stat in stats]

    def get_response(self, stats):
        benefits = {
            benefit.pk: benefit.title or benefit.code
            for benefit in Benefit.objects.all()
        }
        response = sch.BenefitsStatsResponseSchema(
            stats=stats,
            labels=benefits,
        )
        return JsonResponse(response.dict(), safe=False)


class BenefitsYearlyStatsView(BenefitsMixinStatsView, StatsYearlyView):
    def get_date(self, instance):
        return date(instance.year, month=12, day=31)


class BenefitsMonthlyStatsView(BenefitsMixinStatsView, StatsMonthlyView):
    def get_date(self, instance):
        _, last_day = monthrange(instance.year, instance.month)
        return date(year=instance.year, month=instance.month, day=last_day)


class BenefitsDailyStatsView(BenefitsMixinStatsView, StatsDailyView):
    def get_date(self, instance):
        return instance.day
