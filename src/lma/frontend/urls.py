from django.urls import path
from django.views.decorators.csrf import csrf_exempt
from . import views
from django.contrib.admin.views.decorators import staff_member_required


urlpatterns = [
    path(
        "translations",
        views.TranslationsView.as_view(),
        name="translations",
    ),
    path(
        "translations/<lang>",
        views.TranslationsView.as_view(),
        name="translations",
    ),
    path(
        "wealth/<lang>/<int:persons>",
        views.WealthValuesView.as_view(),
        name="wealth_values",
    ),
    path(
        "export",
        staff_member_required(views.ExportTranslationsView.as_view()),
        name="export_translations",
    ),
    path(
        "form",
        views.GetPublishedFormView.as_view(),
        name="published-form"
    ),
    path(
        "survey-editor",
        staff_member_required(views.SurveyEditorView.as_view()),
        name="form-editor"
    ),
    path(
        "surveys",
        staff_member_required(
            views.SurveysListView.as_view()
        ),
        name="surveys-list"
    ),
    path(
        "survey-edit/<pk>",  # Specific survey
        staff_member_required(
            views.SurveyDetailsView.as_view()
        ),
        name="survey-details",
    ),
    path(
        "survey-edit/<pk>/<action>",  # Specific survey
        staff_member_required(
            views.SurveyUpdateView.as_view()
        ),
        name="survey-details",
    ),
    path(
        "survey-edit",  # Last survey or survey creation
        staff_member_required(
            views.SurveyDetailsView.as_view()
        ),
        name="survey-details",
    ),
]
