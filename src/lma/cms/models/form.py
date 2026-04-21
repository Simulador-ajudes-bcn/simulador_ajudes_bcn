from .settings import GlobalSettings
from storage import storage
from wagtail.models import Page, Locale
from .results import ResultsPage
from django.utils import translation


class FormPage(Page):
    class Meta:
        verbose_name = "Página del formulari"

    max_count = 1
    _selected_form = None

    @property
    def selected_form(self):
        if self._selected_form is None:
            settings = GlobalSettings.objects.first()
            self._selected_form = settings.selected_form
        return self._selected_form

    def get_template(self, request, *args, **kwargs):
        if self.selected_form == "old_form":
            return super().get_template(request, *args, **kwargs)
        return "cms/new_form_page.html"

    def get_context(self, request, *args, **kwargs):
        from simulations.schemas.schemas import SimulationResponseSchema

        context = super().get_context(request, *args, **kwargs)
        if self.selected_form == "old_form":
            return context

        current_language = translation.get_language()

        if (
            "/simulacio-dajudes-socials/" in request.path
        ):  # FIXME: Find a better way to know if it is loading a sim
            context["simulation"] = True
            context["current_lang"] = current_language[:2]
            # simulation_id = request.path[request.path.rfind("/") :].replace("/", "")
            # simulation = storage.recover(simulation_id)
            # context["simulation"] = SimulationResponseSchema(
            #     simulation_id=simulation_id,
            #     parent_simulation_id=simulation.parent_hashid,
            #     form=simulation.simulation,
            # ).json()

        try:
            current_locale = Locale.objects.get(language_code=current_language)
        except Locale.DoesNotExist:
            # Fallback to default locale
            current_locale = Locale.get_default()
        context["results_page"] = ResultsPage.objects.filter(
            locale=current_locale
        ).first()
        return context
