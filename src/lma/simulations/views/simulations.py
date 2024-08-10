from django.views import View
from django.http.response import JsonResponse, HttpResponseBadRequest, Http404
from openfisca_core.errors import SituationParsingError, PeriodMismatchError
import json
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
import logging
from openfisca_web_api.handlers import calculate as openfisca_calculate
from simulations import tax_benefit_system
from pydantic import ValidationError
from simulations.schemas.schemas import (
    SimulationResponseSchema,
    SimulationRequestSchema,
    OpenfiscaResultSchema,
    OpenfiscaInputDataSchema,
)
from storage import storage
from simulations.parsers import parse
from simulations.models import Benefit
from django.utils.translation import override


class BenefitsParserMixin:
    def get_given_benefits(self, openfisca_result):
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


@method_decorator(csrf_exempt, name="dispatch")
class SimulationsView(BenefitsParserMixin, View):
    @classmethod
    def parse_form(cls, form):
        form_data = form.dict(exclude_unset=True)
        parsed_data = parse(form_data)
        return OpenfiscaInputDataSchema(**parsed_data).dict(exclude_unset=True)

    @classmethod
    def do_simulation(cls, request_data):
        input_data = SimulationsView.parse_form(request_data.form)
        result = openfisca_calculate(tax_benefit_system, input_data)
        return result

    def store_simulation(self, request_data, result):
        simulation, hashid = storage.store(
            request_data.form.dict(exclude_unset=True),
            result,
            request_data.parent_simulation_id,
            attached_data=request_data.dict(include={"is_professional"}),
        )
        return simulation, hashid

    def post(self, request, *args, **kwargs):
        hashid = None
        try:
            request_data = SimulationRequestSchema(**json.loads(request.body))
            result = SimulationsView.do_simulation(request_data)
            simulation, hashid = None, None
            if "test" not in request.GET.keys():
                simulation, hashid = self.store_simulation(request_data, result)
                logging.info(f"New simulation stored: {hashid}")
            with override(request_data.language.value):
                return JsonResponse(
                    data=SimulationResponseSchema(
                        simulation_id=hashid or "test",
                        time=simulation and simulation.updated_at,
                        benefits=self.get_given_benefits(result),
                        parent_simulation_id=request_data.parent_simulation_id,
                        form=request_data.form.dict(exclude_unset=True),
                    ).dict()
                )
        except json.decoder.JSONDecodeError as e:
            errors, status = (
                f"Exception: {e}\nRequest body: {request.body}\nRequest headers: {request.headers}",
                400,
            )
            logging.exception(errors)
        except (SituationParsingError, PeriodMismatchError) as e:
            errors, status = e.error, e.code or 400
        except (UnicodeEncodeError, UnicodeDecodeError) as e:
            errors, status = f"Error '{e[1]}' is not a valid ASCII value.", 400
        except ValidationError as e:
            errors, status = e.errors(), 400
        except Exception as e:
            errors, status = str(e), 500

        logging.error(f"❌ Errors: {repr(errors)}")

        storage.models.BrokenRequest.objects.create(
            request=request.body.decode('utf-8'), error=str(errors)
        )

        return JsonResponse(data=dict(errors=errors, simulation=hashid), status=status)


class RecoverSimulationView(BenefitsParserMixin, View):
    def get(self, request, simulation_id, *args, **kwargs):
        try:
            simulation = storage.recover(simulation_id)
            if not simulation:
                raise Http404()
            benefits = (
                self.get_given_benefits(simulation.result)
                if simulation.result is not None
                else []
            )
            return JsonResponse(
                data=SimulationResponseSchema(
                    simulation_id=simulation_id,
                    time=simulation.updated_at,
                    benefits=benefits,
                    parent_simulation_id=simulation.parent_hashid,
                    form=simulation.simulation,
                ).dict()
            )
        except Http404 as e:
            raise e
        except Exception as e:
            return JsonResponse(data=dict(error=str(e)), status=500)
