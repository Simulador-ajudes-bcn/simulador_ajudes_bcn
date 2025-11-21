from .generic_views import ExportView as GenericExportView
from django.views.generic import TemplateView
from django.utils.decorators import method_decorator
from django.contrib.admin.views.decorators import staff_member_required
from .decorators import allow_export


@method_decorator(allow_export, name="dispatch")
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


@method_decorator(staff_member_required, name="dispatch")
class MenuView(TemplateView):
    template_name = "lma/menu.html"
