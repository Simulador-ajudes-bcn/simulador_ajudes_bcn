from django.db import models
from django_pydantic_field import SchemaField
from .schemas import Stats as StatsSchema
from . import stats


class Stats(models.Model):
    class Meta:
        abstract = True

    stats = SchemaField(schema=StatsSchema, default=dict)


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


class ActionChoices(models.TextChoices):
    pdf_generation = "pdf"
    simulation_recovery = "load"


class Action(models.Model):
    class Meta:
        db_table = "stats_actions"

    created_at = models.DateTimeField(auto_now_add=True)
    action = models.CharField(
        max_length=10, choices=ActionChoices.choices, null=False, blank=False
    )

    def to_stats(self):
        stats_property_name = {
            ActionChoices.pdf_generation: "pdf_generations",
            ActionChoices.simulation_recovery: "simulations_recovered",
        }
        name = stats_property_name[self.action]
        return StatsSchema(**{name: 1})


def update_cascade(simulation_stats, simulation_date):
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


def append_simulation_stats(simulation):
    simulation_stats = stats.simulation_to_stats(simulation)
    simulation_date = simulation.created_at.date()
    update_cascade(simulation_stats, simulation_date)


def append_action_stats(action):
    action_stats = stats.action_to_stats(action)
    action_date = action.created_at.date()
    update_cascade(action_stats, action_date)
