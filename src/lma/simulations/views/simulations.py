from django.views import View
from django.http.response import JsonResponse, Http404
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
from wagtail.models import Site
from django.conf import settings


FORM_FIELDS_EXCLUSION_DICT = dict(
    residencia={
        "min_valor_de_patrimoni",
        "max_valor_de_patrimoni",
    }
)


def conditional_csrf_exempt(view_class):
    if settings.DEBUG:
        return method_decorator(csrf_exempt, name="dispatch")(view_class)
    return view_class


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

    @staticmethod
    def get_absolute_url(path, request=None):
        if not settings.OVERRIDE_HOSTNAME and request:
            return request.build_absolute_uri(path)

        site = Site.objects.first()

        hostname = site.hostname

        # Asegurar HTTPS
        if not hostname.startswith(('http://', 'https://')):
            # Agregar https:// por defecto
            url = f"https://{hostname}"
        else:
            # Reemplazar http:// por https:// si es necesario
            url = hostname.replace('http://', 'https://')
            if not url.startswith('https://'):
                url = f"https://{url}"
        if path:
            if not path.startswith('/'):
                path = '/' + path
            url += path
        return url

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
                        form=request_data.form.dict(
                            exclude_unset=True, exclude=FORM_FIELDS_EXCLUSION_DICT
                        ),
                        results_url=(
                            hashid
                            and SimulationsView.get_absolute_url(
                                f"/resultat/simulation/{hashid}", self.request
                            )
                        )
                        or None,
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
            request=request.body.decode("utf-8"), error=str(errors)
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
            # Les exportacions "full" són per tests. Si s'importa el valor de patrimoni i es tornés a enviar, llavors
            # aquest valor quedaria sobreescrit. En un test sí que és necessari, no és així amb una simulació qualsevol.
            is_full_export = bool(request.GET.get("full", False))
            exclude_param = (
                dict() if is_full_export else dict(form=FORM_FIELDS_EXCLUSION_DICT)
            )
            return JsonResponse(
                data=SimulationResponseSchema(
                    simulation_id=simulation_id,
                    time=simulation.updated_at,
                    benefits=benefits,
                    parent_simulation_id=simulation.parent_hashid,
                    form=simulation.simulation,
                ).dict(exclude=exclude_param)
            )
        except Http404 as e:
            raise e
        except Exception as e:
            return JsonResponse(data=dict(error=str(e)), status=500)
