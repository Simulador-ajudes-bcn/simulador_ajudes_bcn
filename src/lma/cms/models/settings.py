from django.db import models
from wagtail.contrib.settings.models import register_setting, BaseGenericSetting
from wagtail.admin.panels import FieldPanel
from wagtail.fields import StreamField
from wagtail import blocks


class FooterLink(blocks.StructBlock):
    text = blocks.CharBlock()
    text_es = blocks.CharBlock(required=False)
    text_en = blocks.CharBlock(required=False)
    url = blocks.CharBlock(
        label="Enllaç", required=False
    )  # TODO: , validators=[URLValidator(schemes=['http', 'https', ''])])
    url_es = blocks.CharBlock(label="Enllaç ES", required=False)
    url_en = blocks.CharBlock(label="Enllaç EN", required=False)


@register_setting
class GlobalSettings(BaseGenericSetting):
    CHOICE_OPTIONS = [
        ("old_form", "Formulari estàtic"),
        ("new_dynamic_Form", "Formulari dinàmic"),
    ]

    selected_form = models.CharField(
        max_length=50,
        choices=CHOICE_OPTIONS,
        default="old_form",
        verbose_name="Formulari a mostrar",
    )

    footer_links = StreamField(
        [
            (
                "link",
                FooterLink(),
            )
        ]
    )

    panels = [
        FieldPanel("selected_form"),
        FieldPanel("footer_links"),
    ]
