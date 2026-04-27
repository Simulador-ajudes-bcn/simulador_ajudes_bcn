from django.shortcuts import render
from wagtail.models import Page, Locale
from wagtail.contrib.routable_page.models import RoutablePageMixin, route
from django.http import Http404
from storage import storage
from django.utils import translation
from frontend.models import Translations
from .settings import GlobalSettings
from django.http.response import HttpResponseRedirect


class ResultsPage(RoutablePageMixin, Page):
    class Meta:
        verbose_name = "Página de resultats"

    max_count = 1
    _selected_form = None

    def get_given_benefit_sections(self, openfisca_result):
        # from simulations.views.simulations.BenefitsParserMixin we needed to do it like this to avoid circular imports

        from simulations.schemas.schemas import (
            OpenfiscaResultSchema,
            BenefitResultSections,
        )
        from simulations.models import Benefit

        parsed_result = OpenfiscaResultSchema(**openfisca_result)
        given_benefits = parsed_result.get_given_benefits()
        benefits = [
            Benefit.get_benefit_result(code=benefit, target=target)
            for target, benefits in given_benefits.items()
            for benefit, is_given in benefits.items()
            if is_given
        ]
        return BenefitResultSections.fill_from_list(benefits)

    @property
    def is_old_form(self):
        settings = GlobalSettings.objects.first()
        return settings.selected_form == "old_form"

    @route(r"^simulation/(?P<simulation_id>[-\w]+)/$", name="simulation_results")
    def simulation_results(self, request, simulation_id):
        from .form import FormPage

        if self.is_old_form:
            return HttpResponseRedirect(
                redirect_to=f"/simulacio-dajudes-socials/#/simulacio/{simulation_id}"
            )

        simulation = storage.recover(simulation_id)

        if not simulation:
            raise Http404()

        benefit_sections = (
            self.get_given_benefit_sections(simulation.result)
            if simulation.result is not None
            else []
        )
        benefit_sections.individual_names = {
            key: p["nom"] for key, p in simulation.simulation["persones"].items()
        }


        context = self.get_context(request)
        context["simulation_id"] = simulation_id
        context["parent_simulation_id"] = simulation.parent_hashid
        context["sections"] = benefit_sections
        current_language = translation.get_language()
        context["translations"] = {
            t.identifier: (t.text or t.identifier)
            if current_language[:2] == "ca"
            else (t.i18n and t.i18n.get(f"text_{current_language}") or t.identifier)
            for t in Translations.objects.all()
        }
        try:
            current_locale = Locale.objects.get(language_code=current_language)
        except Locale.DoesNotExist:
            current_locale = Locale.get_default()
        context["form_page_url"] = FormPage.objects.filter(
            locale=current_locale
        ).first().url
        return render(request, self.template, context)
