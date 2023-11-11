from django.views.generic import ListView
from django.http.response import JsonResponse
from frontend.models import Translations
from django.utils.translation import override
from lesmevesajudes.generic_views import ExportView


class TranslationsView(ListView):
    queryset = Translations.objects
    context_object_name = "translations"

    def render_to_response(self, context, **response_kwargs):
        with override(self.kwargs["lang"]):
            translations = {
                text.identifier: text.text_i18n
                for text in context["translations"].all()
            }
            return JsonResponse(data=translations)


class ExportTranslationsView(ExportView):
    filename = "translations"
    model = "frontend.Translations"

