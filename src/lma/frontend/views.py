from django.views.generic import ListView, View, TemplateView
from django.http.response import JsonResponse, HttpResponse
from frontend.models import Translations, WealthValue, Survey
from django.utils.translation import override
from lesmevesajudes.generic_views import ExportView
from .schemas import WealthValueSchema, WealthValuesSchema, FormSchema


class TranslationsView(ListView):
    queryset = Translations.objects
    context_object_name = "translations"

    def render_to_response(self, context, **response_kwargs):
        lang = self.kwargs.get("lang")
        if lang is None:
            return JsonResponse(data={
                text.identifier: dict(ca=text.text, en=text.text_en, es=text.text_es)
                for text in context["translations"].all()
            })
        # TODO: Put this method in cache
        with override(lang):
            translations = {
                text.identifier: text.text_i18n
                for text in context["translations"].all()
            }
            return JsonResponse(data=translations)


class ExportTranslationsView(ExportView):
    filename = "translations"
    model = "frontend.Translations"


class WealthValuesView(View):
    def get(self, request, lang, persons, *args, **kwargs):
        key_persons = WealthValue.get_key_persons(persons)
        values = (
            WealthValue.objects.filter(persons=key_persons)
            .order_by("max_numeric_value")
            .all()
        )
        with override(lang):
            wealth = WealthValuesSchema(
                values=[
                    WealthValueSchema(id=value.pk, label=value.label_i18n)
                    for value in values
                ]
            )
            return JsonResponse(data=wealth.dict())


class SurveyView(View):
    def get(self, request, *args, **kwargs):
        pk = kwargs.get("pk")
        if pk is None:
            survey = Survey.objects.first()
            form = survey.form if survey is not None else FormSchema()
            return JsonResponse(data=form.dict())
        instance = Survey.objects.get(pk=int(pk))
        return JsonResponse(data=instance.form.dict())

    def post(self, request, *args, **kwargs):
        form = FormSchema.parse_raw(request.body)
        Survey.objects.create(form=form)
        return HttpResponse()


class GetPublishedSurveyView(View):
    def get(self, request, *args, **kwargs):
        instance = Survey.objects.get(published=True).first()
        return JsonResponse(data=instance.survey.dict())


class FormEditorClientView(TemplateView):
    template_name = "frontend/form-editor.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["mode"] = "editor" if "/form-editor" in self.request.path else "client"
        context["surveys"] = Survey.objects.all()
        return context
