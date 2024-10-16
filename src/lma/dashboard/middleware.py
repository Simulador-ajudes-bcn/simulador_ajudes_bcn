from django.urls import resolve
from .models import ActionChoices, Action


class StatsMiddleware:
    """
    When a request is done, it obtains the name of the view. If that name has a
    related action, it stores that action on the request. When there is a response,
    and if that response status is 200 and if the request had a related action, it
    stores that action.
    """

    def __init__(self, get_response):
        self.get_response = get_response
        self.url_action_names = {
            "report_simulation": ActionChoices.pdf_generation,
            "recover": ActionChoices.simulation_recovery,
        }

    def __call__(self, request):
        response = self.get_response(request)
        return self.process_response(request, response)

    def process_response(self, request, response):
        resolver_match = resolve(request.path_info)
        url_action = self.url_action_names.get(resolver_match.url_name)
        if url_action and response.status_code == 200:
            Action.objects.create(action=url_action)
        return response
