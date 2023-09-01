from django.contrib import admin
from .models import Simulations
from .idgenerator import encode_hashid
from django.utils.safestring import mark_safe
from django.urls import reverse
import json


@admin.register(Simulations)
class SimulationsAdmin(admin.ModelAdmin):
    fields = [
        "get_hid",
        "get_parent_hid_field",
        "created_at",
        "is_successful",
        "get_simulation",
        "get_result",
    ]
    list_display = [
        "get_hid",
        "is_successful",
        "created_at",
        "get_parent_hid",
    ]
    readonly_fields = [
        "get_hid",
        "get_parent_hid_field",
        "created_at",
        "is_successful",
        "get_simulation",
        "get_result",
    ]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def get_hid(self, obj):
        if not obj:
            return None
        return encode_hashid(obj.pk)

    get_hid.short_description = "Identificador"

    def get_parent_hid(self, obj):
        if not obj or not obj.parent:
            return None
        return encode_hashid(obj.parent.pk)

    get_parent_hid.short_description = "Pare"

    def get_parent_hid_field(self, obj):
        if not obj or not obj.parent:
            return "-"
        return mark_safe(
            f'<a href="{reverse("admin:storage_simulations_change", args=[obj.parent.pk])}">{encode_hashid(obj.parent.pk)}</a>'
        )

    get_parent_hid_field.short_description = "Pare"

    def get_simulation(self, obj):
        if not obj:
            return None
        return mark_safe(f"<pre>{json.dumps(obj.simulation, indent=2)}</pre>")

    get_simulation.short_description = "Petició"

    def get_result(self, obj):
        if not obj:
            return None
        return mark_safe(f"<pre>{json.dumps(obj.result, indent=2)}</pre>")

    get_result.short_description = "Resultat d'Openfisca"
