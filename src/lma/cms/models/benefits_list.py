from django.db import models
from wagtail.models import Page
from wagtail.admin.panels import FieldPanel
from .benefit import BenefitPage, BenefitCategory


class BenefitsListPage(Page):
    max_count = 1
    parent_page_types = ["HomePage"]
    subpage_types = ["BenefitPage"]

    name = models.CharField(
        max_length=255,
        verbose_name="Nom identificatiu de la pàgina",
        default=None,
        blank=True,
        null=True,
        help_text="Nom intern de la pàgina i dependent del idioma. No es veu en el front.",
    )

    select_text = models.CharField(max_length=250, null=True, blank=True)

    content_panels = Page.content_panels + [
        FieldPanel("name"),
        FieldPanel("select_text"),
    ]

    def get_context(self, request, *args, **kwargs):
        context = super().get_context(request)
        context["benefits"] = BenefitPage.objects.order_by("title").live().public()
        context["categories"] = BenefitCategory.objects.order_by("name").all()
        return context

    def get_admin_display_title(self):
        return self.name or super().get_admin_display_title()
