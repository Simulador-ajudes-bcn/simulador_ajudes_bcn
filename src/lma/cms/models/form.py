from wagtail.models import Page


class FormPage(Page):
    class Meta:
        verbose_name = "Página del formulari"

    max_count = 1
