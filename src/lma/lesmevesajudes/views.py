from django.views.generic import View
from django.http.response import JsonResponse


class HomeView(View):
    def get(self, request, *args, **kwargs):
        return JsonResponse(
            data=dict(message="Are you talking to me?")
        )
