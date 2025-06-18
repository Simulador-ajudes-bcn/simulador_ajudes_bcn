from django.urls import path
from . import views
from django.contrib.admin.views.decorators import staff_member_required


urlpatterns = [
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
]
