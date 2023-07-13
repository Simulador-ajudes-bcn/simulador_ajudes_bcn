from django.core.management.base import BaseCommand
from dashboard import stats
from dashboard.models import StatsDaily, StatsMonthly, StatsYearly
from storage.models import Simulations
from datetime import timedelta


class Command(BaseCommand):
    def handle(self, *args, **options):
        StatsDaily.objects.all().delete()
        StatsMonthly.objects.all().delete()
        StatsYearly.objects.all().delete()

        daily_stats = stats.find_daily_stats(Simulations.objects)
        StatsDaily.objects.bulk_create(
            StatsDaily(day=day, stats=day_values)
            for day, day_values in daily_stats.items()
        )

        if not daily_stats:
            return

        min_day, max_day = min(daily_stats.keys()), max(daily_stats.keys())
        empty_days = [
            min_day + timedelta(days=x)
            for x in range((max_day - min_day).days + 1)
            if (min_day + timedelta(days=x)) not in daily_stats.keys()
        ]
        StatsDaily.objects.bulk_create(StatsDaily(day=day) for day in empty_days)

        monthly_stats = stats.find_monthly_stats(StatsDaily.objects)
        StatsMonthly.objects.bulk_create(
            StatsMonthly(month=month[0], year=month[1], stats=month_values)
            for month, month_values in monthly_stats.items()
        )

        yearly_stats = stats.find_yearly_stats(StatsMonthly.objects)
        StatsYearly.objects.bulk_create(
            StatsYearly(year=year, stats=year_values)
            for year, year_values in yearly_stats.items()
        )
