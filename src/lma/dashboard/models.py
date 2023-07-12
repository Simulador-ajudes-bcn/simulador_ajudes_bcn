from django.db import models
from django_pydantic_field import SchemaField
from .schemas import Stats
from . import stats


class Stats(models.Model):
    class Meta:
        abstract = True

    stats = SchemaField(schema=Stats, default=dict)


class StatsDaily(Stats):
    class Meta:
        db_table = "stats_daily"

    day = models.DateField(null=False, unique=True)


class StatsMonthly(Stats):
    class Meta:
        db_table = "stats_monthly"
        unique_together = (
            "month",
            "year",
        )

    month = models.IntegerField(null=False)
    year = models.IntegerField(null=False)


class StatsYearly(Stats):
    class Meta:
        db_table = "stats_yearly"

    year = models.IntegerField(null=False, unique=True)


def append_simulation_stats(simulation):
    simulation_stats = stats.simulation_to_stats(simulation)
    simulation_date = simulation.created_at.date()

    daily, _ = StatsDaily.objects.get_or_create(day=simulation_date)
    daily.stats = stats.append_stats(daily.stats, simulation_stats)
    daily.save()

    monthly, _ = StatsMonthly.objects.get_or_create(
        month=simulation_date.month, year=simulation_date.year
    )
    monthly.stats = stats.append_stats(monthly.stats, simulation_stats)
    monthly.save()

    yearly, _ = StatsYearly.objects.get_or_create(year=simulation_date.year)
    yearly.stats = stats.append_stats(yearly.stats, simulation_stats)
    yearly.save()
