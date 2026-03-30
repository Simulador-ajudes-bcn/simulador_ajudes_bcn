from django.views.generic import ListView, View, TemplateView
from django.http.response import JsonResponse, HttpResponse
from frontend.models import Translations, WealthValue, Survey
from django.utils.translation import override
from lesmevesajudes.generic_views import ExportView
from .schemas import WealthValueSchema, WealthValuesSchema, FormSchema
from django.urls import reverse


class TranslationsView(ListView):
    queryset = Translations.objects
    context_object_name = "translations"

    def render_to_response(self, context, **response_kwargs):
        lang = self.kwargs.get("lang")
        if lang is None:
            return JsonResponse(
                data={
                    text.identifier: dict(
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
        survey = Survey.objects.create(form=form)
        return JsonResponse({"url": reverse("form-client", args=(survey.pk,))})


class GetPublishedFormView(View):
    def get(self, request, *args, **kwargs):
        instance = (
            Survey.objects.filter(published=True).first() or Survey.objects.first()
        )
        return JsonResponse(data=instance.form.dict())


class FormEditorView(TemplateView):
    template_name = "frontend/form-editor.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["surveys"] = Survey.objects.all()
        pk = kwargs.get("pk")
        if pk is None:
            # Get the first survey if no pk is provided
            survey = Survey.objects.first()
            pk = survey.pk if survey else None
        context["current_version"] = pk
        return context


class FormClientView(TemplateView):
    template_name = "frontend/form-client.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        pk = kwargs.get("pk")
        if pk is None:
            # Get the first survey if no pk is provided
            survey = Survey.objects.first()
            pk = survey.pk if survey else None
        context["current_version"] = pk
        return context


class SurveyVersionsTableView(TemplateView):
    template_name = "frontend/_survey_versions_table.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        version_id = self.request.GET.get("id") or kwargs.get("pk")
        if version_id:
            context["surveys"] = Survey.objects.filter(pk=version_id)
        else:
            context["surveys"] = Survey.objects.all()
        context["current_version"] = self.request.GET.get("version")
        return context


class TogglePublishSurveyView(View):
    def post(self, request, pk, *args, **kwargs):
        survey = Survey.objects.get(pk=pk)
        survey.published = not survey.published
        survey.save()

        # Return the updated table
        surveys = Survey.objects.all()
        current_version = request.GET.get("version")
        return HttpResponse(self.render_table(request, surveys, current_version))

    def render_table(self, request, surveys, current_version=None):
        from django.template.loader import render_to_string

        return render_to_string(
            "frontend/_survey_versions_table.html",
            {"surveys": surveys, "current_version": current_version},
            request=request,
        )


class TogglePinSurveyView(View):
    def post(self, request, pk, *args, **kwargs):
        survey = Survey.objects.get(pk=pk)
        survey.pinned = not survey.pinned
        survey.save()

        # Return the updated table
        surveys = Survey.objects.all()
        current_version = request.GET.get("version")
        return HttpResponse(self.render_table(request, surveys, current_version))

    def render_table(self, request, surveys, current_version=None):
        from django.template.loader import render_to_string

        return render_to_string(
            "frontend/_survey_versions_table.html",
            {"surveys": surveys, "current_version": current_version},
            request=request,
        )
