from django.views.generic import ListView, View, TemplateView
from django.http.response import JsonResponse, HttpResponse
from frontend.models import Translations, WealthValue, Survey
from django.utils.translation import override
from lesmevesajudes.generic_views import ExportView
from .schemas import WealthValueSchema, WealthValuesSchema, FormSchema
from django.db import connection
from markdown import markdown


class TranslationsView(ListView):
    queryset = Translations.objects
    context_object_name = "translations"

    def render_to_response(self, context, **response_kwargs):
        lang = self.kwargs.get("lang")
        if lang is None:
            return JsonResponse(
                data={
                    text.identifier: dict(
                        ca=markdown(text.text), en=markdown(text.text_en), es=markdown(text.text_es)
                    ) if text.identifier.startswith("md_") else dict(
                        ca=text.text, en=text.text_en, es=text.text_es
                    )
                    for text in context["translations"].all()
                }
            )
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


class GetPublishedFormView(View):
    """
    To obtain the current published form.
    """

    def get(self, request, *args, **kwargs):
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT COALESCE(
                    (SELECT form FROM lesmevesajudes.frontend_survey 
                     WHERE published = true 
                     ORDER BY version DESC 
                     LIMIT 1),
                    (SELECT form FROM lesmevesajudes.frontend_survey 
                     ORDER BY version DESC 
                     LIMIT 1)
                ) as form
            """)
            row = cursor.fetchone()
            return HttpResponse(row[0], content_type="application/json")


class SurveyDetailsView(View):
    """
    To obtain or create a form version details
    """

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
        survey = Survey.objects.create(form=form)
        return JsonResponse({"pk": survey.pk, "created_on": survey.created_on})


class SurveysListView(View):
    def get(self, request, *args, **kwargs):
        surveys = Survey.objects.values("pk", "pinned", "published", "created_on")
        return JsonResponse(dict(surveys=list(surveys)))


class SurveyUpdateView(View):
    def pin(self, survey):
        survey.pinned = not survey.pinned
        survey.save()

    def publish(self, survey):
        survey.published = not survey.published
        survey.save()

    def post(self, request, *args, **kwargs):
        survey_id = kwargs.get("pk")
        update_action = kwargs.get("action")
        survey = Survey.objects.filter(pk=survey_id).first()
        getattr(self, update_action)(survey)
        return HttpResponse()


class SurveyEditorView(TemplateView):
    template_name = "frontend/form-editor.html"
