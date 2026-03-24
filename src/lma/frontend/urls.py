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
    path("survey/<pk>", views.SurveyView.as_view(), name="get-survey-by-pk"),
    path("form", views.GetPublishedSurveyView.as_view(), name="get-published-survey"),
    path("form-client", staff_member_required(views.FormEditorClientView.as_view()), name="show-form-client"),
    path("form-editor", staff_member_required(views.FormEditorClientView.as_view()), name="show-form-editor"),
]
