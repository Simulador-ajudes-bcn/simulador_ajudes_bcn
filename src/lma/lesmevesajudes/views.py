from django.http import JsonResponse

from .generic_views import ExportView as GenericExportView
from django.views.generic import TemplateView, View
from django.utils.decorators import method_decorator
from django.contrib.admin.views.decorators import staff_member_required
from .decorators import allow_export
import json


@method_decorator(allow_export, name="dispatch")
class ExportView(GenericExportView):
    items = {
        "translations": "frontend.Translations",
        "benefits": "simulations.Benefit",
        "wealth": "frontend.WealthValue",
    }

    def get_filename(self, request, *args, **kwargs):
        return kwargs["item"]

    def get_model(self, request, *args, **kwargs):
        item = kwargs["item"]
        return self.items[item]


@method_decorator(staff_member_required, name="dispatch")
class MenuView(TemplateView):
    template_name = "lma/menu.html"


class ClientIdView(View):
    def dispatch(self, request, *args, **kwargs):
        try:
            with open("clientid.json") as f:
                value = json.loads(f.read())
                return JsonResponse(value)
        except FileNotFoundError:
            return JsonResponse({"ClientId": "not-found"})

