from django.core.management.base import BaseCommand
from dashboard import stats
from dashboard.models import StatsDaily, StatsMonthly, StatsYearly, Action
from storage.models import Simulations
from datetime import timedelta


class Command(BaseCommand):
    def handle(self, *args, **options):
        StatsDaily.objects.all().delete()
        StatsMonthly.objects.all().delete()
        StatsYearly.objects.all().delete()

        action_stats = stats.get_action_stats(Action.objects.order_by("-created_at").all())
        daily_stats = stats.find_daily_stats(
            Simulations.objects.order_by("-created_at"),
            initial_stats=action_stats
        )
        StatsDaily.objects.bulk_create(
            StatsDaily(day=day, stats=day_values)
            for day, day_values in daily_stats.items()
        )

        if not daily_stats:
            print("No daily stats found")
            return
        print(f"{len(daily_stats)} daily stats found.")

        min_day, max_day = min(daily_stats.keys()), max(daily_stats.keys())
        empty_days = [
            min_day + timedelta(days=x)
            for x in range((max_day - min_day).days + 1)
            if (min_day + timedelta(days=x)) not in daily_stats.keys()
        ]
        StatsDaily.objects.bulk_create(StatsDaily(day=day) for day in empty_days)
        print(f"{len(empty_days)} empty daily stats found.")

        monthly_stats = stats.find_monthly_stats(StatsDaily.objects.order_by("day"))
        StatsMonthly.objects.bulk_create(
            StatsMonthly(month=month[0], year=month[1], stats=month_values)
            for month, month_values in monthly_stats.items()
        )
        print(f"{len(monthly_stats)} monthly stats found.")

        yearly_stats = stats.find_yearly_stats(
            StatsMonthly.objects.order_by("month", "year")
        )
        StatsYearly.objects.bulk_create(
            StatsYearly(year=year, stats=year_values)
            for year, year_values in yearly_stats.items()
        )
        print(f"{len(yearly_stats)} yearly stats found.")
