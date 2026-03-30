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
        "survey",
        csrf_exempt(
            views.SurveyView.as_view()
        ),  # FIXME: Remove this CSRF exempt. Just exempt it on dev
        name="get-survey",
    ),
    path(
        "survey/<pk>",
        csrf_exempt(staff_member_required(views.SurveyView.as_view())),
        name="get-survey-by-pk",
    ),
    path("form", views.GetPublishedFormView.as_view(), name="get-published-form"),
    path(
        "form-client",
        staff_member_required(views.FormClientView.as_view()),
        name="form-client",
    ),
    path(
        "form-client/<pk>",
        staff_member_required(views.FormClientView.as_view()),
        name="form-client",
    ),
    path(
        "form-editor",
        staff_member_required(views.FormEditorView.as_view()),
        name="form-editor",
    ),
    path(
        "form-editor/<pk>",
        staff_member_required(views.FormEditorView.as_view()),
        name="form-editor",
    ),
    path(
        "survey-versions-table",
        staff_member_required(views.SurveyVersionsTableView.as_view()),
        name="survey-versions-table",
    ),
    path(
        "survey-versions-table/<int:pk>",
        staff_member_required(views.SurveyVersionsTableView.as_view()),
        name="survey-versions-table-by-id",
    ),
    path(
        "toggle-publish-survey/<int:pk>",
        staff_member_required(views.TogglePublishSurveyView.as_view()),
        name="toggle-publish-survey",
    ),
    path(
        "toggle-pin-survey/<int:pk>",
        staff_member_required(views.TogglePinSurveyView.as_view()),
        name="toggle-pin-survey",
    ),
]
