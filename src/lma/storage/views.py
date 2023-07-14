from django.views import View
from django.http.response import JsonResponse, HttpResponseBadRequest, Http404
from . import models
import json
from lesmevesajudes.core.idgenerator import encode_hashid, decode_hashid
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
import logging


class BadRequestException(Exception):
    pass


@method_decorator(csrf_exempt, name="dispatch")
class StoreView(View):
    def parse_request_body(self, body):
        simulation = json.loads(body["simulation"])
        if not all(k in simulation.keys() for k in ["result", "data"]):
            raise BadRequestException()
        return simulation

    def create_simulation(self, simulation, parent_id=None):
        parent_id = decode_hashid(parent_id or simulation.get("initial_simulation_id"))
        parent = models.Simulations.objects.get(pk=parent_id) if parent_id else None
        instance = models.Simulations.objects.create(
            simulation=simulation["data"], result=simulation["result"], parent=parent
        )
        return JsonResponse(
            data=dict(
                status="success",
                message="Inserted one simulation",
                id=encode_hashid(instance.id),
            )
        )

    def post(self, request, *args, **kwargs):
        try:
            body = json.loads(request.body)
            simulation = self.parse_request_body(body)
            simulation_id = simulation.get("id", None)
            return self.create_simulation(simulation, parent_id=simulation_id)
        except (BadRequestException, json.decoder.JSONDecodeError) as e:
            logging.exception(
                f"Exception: {e}\nRequest body: {request.body}\nRequest headers: {request.headers}"
            )
            return HttpResponseBadRequest()
        except models.Simulations.DoesNotExist:
            raise Http404()

    def get(self, request, simulation_id, *args, **kwargs):
        try:
            simulation = models.Simulations.objects.get(pk=decode_hashid(simulation_id))
            return JsonResponse(
                data=dict(simulation=simulation.simulation, result=simulation.result)
            )
        except Exception as e:
            raise e
