from django.views.generic import View
from .generic_views import ExportView as GenericExportView
from django.http.response import JsonResponse


class ClientJsonView(View):
    def get(self, request, *args, **kwargs):
        return JsonResponse(data={"clientId": "to-be-overriden"})


class HomeView(View):
    def get(self, request, *args, **kwargs):
        return JsonResponse(data=dict(message="Are you talking to me?"))


class ExportView(GenericExportView):
    items = {
        "translations": "frontend.Translations",
        "benefits": "simulations.Benefit",
        "categories": "simulations.Category",
        "organisations": "simulations.Organisation",
        "wealth": "frontend.WealthValue",
    }

    def get_filename(self, request, *args, **kwargs):
        return kwargs["item"]

    def get_model(self, request, *args, **kwargs):
        item = kwargs["item"]
        return self.items[item]
