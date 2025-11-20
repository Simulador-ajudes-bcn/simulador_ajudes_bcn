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
    footer_links = StreamField(
        [
            (
                "link",
                FooterLink(),
            )
        ]
    )

    panels = [
        FieldPanel("footer_links"),
    ]
