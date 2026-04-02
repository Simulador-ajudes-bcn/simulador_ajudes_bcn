from django.shortcuts import render
from wagtail.models import Page
from wagtail.contrib.routable_page.models import RoutablePageMixin, route
from django.http import Http404
from storage import storage


class ResultsPage(RoutablePageMixin, Page):
    class Meta:
        verbose_name = "Página de resultats"

    max_count = 1
    _selected_form = None

    def get_given_benefits(self, openfisca_result):
        # from simulations.views.simulations.BenefitsParserMixin we needed to do it like this to avoid circular imports

        from simulations.schemas.schemas import OpenfiscaResultSchema
        from simulations.models import Benefit

        parsed_result = OpenfiscaResultSchema(**openfisca_result)
        given_benefits = parsed_result.get_given_benefits()
        benefits = [
            Benefit.get_benefit_result(code=benefit, target=target)
            for target, benefits in given_benefits.items()
            for benefit, is_given in benefits.items()
            if is_given
        ]
        return [
            benefit.dict(exclude_unset=True)
            for benefit in benefits
            if benefit is not None
        ]

    @route(r"^simulation/(?P<simulation_id>[-\w]+)/$", name="simulation_results")
    def simulation_results(self, request, simulation_id):
        from simulations.schemas.schemas import SimulationResponseSchema

        # View with named parameter
        context = self.get_context(request)
        context["simulation_id"] = simulation_id

        simulation = storage.recover(simulation_id)
        if not simulation:
            raise Http404()
        benefits = (
            self.get_given_benefits(simulation.result)
            if simulation.result is not None
            else []
        )
        context["simulation"] = SimulationResponseSchema(
            simulation_id=simulation_id,
            time=simulation.updated_at,
            benefits=benefits,
            parent_simulation_id=simulation.parent_hashid,
            form=simulation.simulation,
        )

        return render(request, self.template, context)
