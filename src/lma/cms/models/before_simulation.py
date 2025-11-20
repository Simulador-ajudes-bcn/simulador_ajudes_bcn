from wagtail.models import Page, Locale
from wagtail.admin.panels import FieldPanel, MultiFieldPanel
from django.db import models
from wagtailmarkdown.fields import MarkdownField
from wagtail.fields import StreamField
from wagtail import blocks
from wagtailmarkdown.blocks import MarkdownBlock
from .help_texts import markdown_text
from django.utils import translation
from .form import FormPage


class CommonContentBox(blocks.StructBlock):
    icon = blocks.CharBlock(required=False)
    title = blocks.CharBlock()
    body = MarkdownBlock(help_text=markdown_text)


class BeforeSimulationPage(Page):
    name = models.CharField(
        max_length=255,
        verbose_name="Nom identificatiu de la pàgina",
        default=None,
        blank=True,
        null=True,
    )
    more_button_text = models.CharField(
        max_length=100,
        verbose_name="Text pel botó de llegir més",
        default="Leer más",
        blank=False,
        null=False,
    )
    banner_title = models.CharField(max_length=250, verbose_name="Títol del banner")
    banner_summary = MarkdownField(verbose_name="Resum del banner")
    banner_modal_content = MarkdownField(verbose_name="Contingut del banner")

    content = StreamField(
        [
            ("box", CommonContentBox()),
        ],
        default=None,
        null=True,
    )

    max_count = 1
    parent_page_types = ["HomePage"]
    subpage_types = []

    content_panels = Page.content_panels + [
        FieldPanel("name"),
        FieldPanel("more_button_text"),
        MultiFieldPanel(
            [
                FieldPanel("banner_title"),
                FieldPanel("banner_summary"),
                FieldPanel("banner_modal_content"),
            ]
        ),
        FieldPanel("content"),
    ]

    def get_admin_display_title(self):
        return self.name or super().get_admin_display_title()

    def get_context(self, request, *args, **kwargs):
        context = super().get_context(request, *args, **kwargs)
        current_language = translation.get_language()
        try:
            current_locale = Locale.objects.get(language_code=current_language)
        except Locale.DoesNotExist:
            # Fallback to default locale
            current_locale = Locale.get_default()
        return {
            "form_page": FormPage.objects.filter(locale=current_locale).first(),
            **context,
        }
