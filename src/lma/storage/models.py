from django.db import models
from django.db.models.signals import post_save
from dashboard.models import append_simulation_stats, append_action_stats, Action
from storage.idgenerator import encode_hashid
from django.db.models.expressions import F, Func, Value
from django.db.models.aggregates import Count


class SimulationsExtendedManager(models.Manager):
    def get_queryset(self):
        """Overrides the models.Manager method"""
        qs = (
            super()
            .get_queryset()
            .annotate(
                persones=Func(
                    F("simulation"),
                    Value("persones"),
                    function="jsonb_extract_path_text",
                    output_field=models.JSONField(),
                ),
            )
            # .values("persones")
            # .annotate(
            #     n_persones=Count("persones")
            # )
        )
        return qs


class Simulations(models.Model):
    class Meta:
        db_table = "simulations"
        verbose_name = "Simulation"
        verbose_name_plural = "Simulations"

    objects = models.Manager()
    ext_objects = SimulationsExtendedManager()

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    result = models.JSONField(blank=True, null=True)
    parent = models.ForeignKey(
        "Simulations", blank=True, null=True, on_delete=models.SET_NULL
    )
    simulation = models.JSONField(blank=True, null=True)
    attached_data = models.JSONField(blank=True, null=True)

    @property
    def parent_hashid(self):
        if not self.parent:
            return None
        return encode_hashid(self.parent.pk)

    @property
    def hashid(self):
        return encode_hashid(self.pk)


class BrokenRequest(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    request = models.TextField(blank=True, null=True)
    error = models.TextField(blank=True, null=True)


def simulation_saved(sender, instance, **kwargs):
    append_simulation_stats(instance)


def action_saved(sender, instance, **kwargs):
    append_action_stats(instance)


post_save.connect(simulation_saved, Simulations)
post_save.connect(action_saved, Action)
