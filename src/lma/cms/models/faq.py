from wagtail.models import Page
from wagtail.fields import StreamField
from wagtail.admin.panels import FieldPanel
from django.db import models
from wagtail import blocks
from wagtailmarkdown.blocks import MarkdownBlock
from .help_texts import markdown_text


class FaqSectionBlock(blocks.StructBlock):
    title = blocks.CharBlock()
    questions = blocks.ListBlock(
        blocks.StructBlock(
            [
                ("question", blocks.CharBlock()),
                ("answer", MarkdownBlock(help_text=markdown_text)),
            ]
        ),
    )


class FaqPage(Page):
    name = models.CharField(
        max_length=255,
        verbose_name="Nom identificatiu de la pàgina",
        default=None,
        blank=True,
        null=True,
    )

    max_count = 1
    parent_page_types = ["HomePage"]
    subpage_types = []

    body = StreamField(
        [
            ("sections", FaqSectionBlock()),
        ],
        use_json_field=True,
        blank=True,
        null=True,
    )

    content_panels = Page.content_panels + [
        FieldPanel("name"),
        FieldPanel("body"),
    ]

    def get_admin_display_title(self):
        return self.name or super().get_admin_display_title()
