from django.db import models
from django.db.models.signals import post_save
from dashboard.models import append_simulation_stats


class Simulations(models.Model):
    class Meta:
        db_table = "simulations"

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    result = models.JSONField(blank=True, null=True)
    parent = models.ForeignKey(
        "Simulations", blank=True, null=True, on_delete=models.SET_NULL
    )
    simulation = models.JSONField(blank=True, null=True)


def simulation_saved(sender, instance, **kwargs):
    append_simulation_stats(instance)


post_save.connect(simulation_saved, Simulations)
