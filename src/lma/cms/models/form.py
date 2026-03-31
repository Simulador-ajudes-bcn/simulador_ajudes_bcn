from wagtail.models import Page
from .settings import GlobalSettings


class FormPage(Page):
    class Meta:
        verbose_name = "Página del formulari"

    max_count = 1
    _selected_form = None

    @property
    def selected_form(self):
        if self._selected_form is None:
            settings = GlobalSettings.objects.first()
            self._selected_form = settings.selected_form
        return self._selected_form

    def get_template(self, request, *args, **kwargs):
        if self.selected_form == "old_form":
            return super().get_template(request, *args, **kwargs)
        return "cms/new_form_page.html"
