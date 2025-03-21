from django.contrib import admin
from .models import Simulations, BrokenRequest
from .idgenerator import encode_hashid, decode_hashid
from django.utils.safestring import mark_safe
from django.urls import reverse
from django.utils.safestring import SafeString
from django.http import HttpResponseRedirect
import json
from fastcore.xml import *


html = lambda x: mark_safe(to_xml(x))


@admin.register(Simulations)
class SimulationsAdmin(admin.ModelAdmin):
    fields = [
        "get_hid",
        "get_parent_hid_field",
        "created_at",
        "download_report",
        "options",
        "get_simulation",
        "get_result",
        "get_attached_data",
    ]
    list_display = [
        "get_hid",
        "n_persones",
        "created_at",
        "get_parent_hid",
        "download_report",
    ]
    readonly_fields = [
        "get_hid",
        "get_parent_hid_field",
        "created_at",
        "get_simulation",
        "get_result",
        "get_attached_data",
    ]
    change_list_template = "storage/admin/benefits_changelist.html"

    def get_queryset(self, request):
        qs = Simulations.ext_objects.get_queryset()
        ordering = self.get_ordering(request)
        if ordering:
            qs = qs.order_by(*ordering)
        return qs

    def n_persones(self, obj):
        if obj is None or obj.persones is None:
            return ""
        return f"{len(obj.persones)}"

    n_persones.short_description = "Persones"

    def get_urls(self):
        """
        This attaches the tables to the url namespace of the entity in the admin site
        """
        from django.urls import path

        urls = super().get_urls()
        custom_urls = [
            path(
                "by_hid",
                self.admin_site.admin_view(self.by_hid),
                name="by_hid",
            ),
            path(
                "re_execute/<simulation_id>",
                self.admin_site.admin_view(self.re_execute),
                name="re_execute",
            ),
        ]
        return custom_urls + urls

    def by_hid(self, request, *args, **kwargs):
        pk = decode_hashid(request.POST["hid"])
        return HttpResponseRedirect(
            redirect_to=reverse("admin:storage_simulations_change", args=[pk])
        )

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
        if not obj or not obj.parent_id:
            return None
        return encode_hashid(obj.parent_id)

    get_parent_hid.short_description = "Pare"

    def download_report(self, obj):
        if obj is None:
            return ""
        url = reverse("report_simulation", args=["ca", obj.hashid])
        download_pdf = to_xml(A("Download", href=url, target="_blank"))
        download_html = to_xml(A("HTML", href=f"{url}?html=1", target="_blank"))
        return SafeString(f"{download_pdf} | {download_html}")

    download_report.short_description = "Report"

    def options(self, obj):
        if obj is None:
            return ""
        url = reverse("admin:re_execute", args=[obj.pk])
        return SafeString(f'<a href="{url}" class="button">🔁 Re-Executa</a>')

    options.short_description = "Opcions"

    def re_execute(self, request, simulation_id, *args, **kwargs):
        from simulations.views import SimulationsView
        from simulations.schemas.schemas import SimulationRequestSchema, InputFormSchema

        simulation = Simulations.objects.get(pk=simulation_id)
        result = SimulationsView.do_simulation(
            SimulationRequestSchema(form=InputFormSchema(**simulation.simulation))
        )
        simulation.result = result
        simulation.save()

        url = reverse("admin:storage_simulations_change", args=[simulation_id])
        return HttpResponseRedirect(redirect_to=url)

    def get_parent_hid_field(self, obj):
        if not obj or not obj.parent:
            return "-"
        url = reverse("admin:storage_simulations_change", args=[obj.parent.pk])
        link = A(encode_hashid(obj.parent.pk), href=url)
        return html(link)

    get_parent_hid_field.short_description = "Pare"

    def get_simulation(self, obj):
        if not obj:
            return None
        formatted_json = f"{json.dumps(obj.simulation, indent=2)}"
        return html(Pre(formatted_json))

    get_simulation.short_description = "Petició"

    def get_result(self, obj):
        if not obj:
            return None
        formatted_json = json.dumps(obj.result, indent=2)
        return html(Pre(formatted_json))

    get_result.short_description = "Resultat d'Openfisca"

    def get_attached_data(self, obj):
        if not obj:
            return None
        if not obj.attached_data:
            return ""
        formatted_json = json.dumps(obj.attached_data, indent=2)
        return html(Pre(formatted_json))

    get_attached_data.short_description = "Informació adicional"


@admin.register(BrokenRequest)
class BrokenRequestAdmin(admin.ModelAdmin):
    fields = [
        "created_at",
        "options",
        "get_request",
        "error",
    ]
    list_display = [
        "created_at",
        "error",
    ]
    readonly_fields = [
        "created_at",
        "get_request",
        "error",
    ]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return True

    def has_change_permission(self, request, obj=None):
        return False

    def get_request(self, obj):
        if not obj:
            return None
        try:
            formatted_json = json.dumps(json.loads(obj.request), indent=2)
            return html(Pre(formatted_json))
        except Exception:
            return mark_safe(obj.request)

    get_request.short_description = "Request"

    def get_urls(self):
        """
        This attaches the tables to the url namespace of the entity in the admin site
        """
        from django.urls import path

        urls = super().get_urls()
        custom_urls = [
            path(
                "re_execute_broken/<broken_id>",
                self.admin_site.admin_view(self.re_execute_broken),
                name="re_execute_broken",
            ),
        ]
        return custom_urls + urls

    def options(self, obj):
        if obj is None:
            return ""
        url = reverse("admin:re_execute_broken", args=[obj.pk])
        return SafeString(f'<a href="{url}" class="button">🔁 Re-Executa</a>')

    options.short_description = "Opcions"

    def re_execute_broken(self, request, broken_id, *args, **kwargs):
        from simulations.views import SimulationsView
        from simulations.schemas.schemas import SimulationRequestSchema, InputFormSchema

        broken = BrokenRequest.objects.get(pk=broken_id)
        req = json.loads(broken.request)
        result = SimulationsView.do_simulation(
            SimulationRequestSchema(form=InputFormSchema(**req["form"]))
        )
        url = reverse("admin:storage_brokenrequest_change", args=[broken_id])
        return HttpResponseRedirect(redirect_to=url)
