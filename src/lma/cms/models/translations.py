from wagtail.contrib.settings.models import register_setting, BaseGenericSetting
from wagtail.admin.panels import FieldPanel, HelpPanel
from wagtail.fields import StreamField
from wagtail import blocks
from .help_texts import translation_strings as help_text_translation_strings


class TranslationString(blocks.StructBlock):
    key = blocks.CharBlock(label="Clau", required=False)
    ca = blocks.CharBlock(label="Català", required=False)
    es = blocks.CharBlock(label="Espanyol", required=False)
    en = blocks.CharBlock(label="Anglés", required=False)

    def __str__(self):
        return self.key


@register_setting
class TranslationSettings(BaseGenericSetting):
    translation_strings = StreamField(
        [
            (
                "translation",
                TranslationString(),
            )
        ],
        verbose_name="Cadenes de traducció",
    )

    panels = [
        HelpPanel(help_text_translation_strings),
        FieldPanel("translation_strings"),
    ]
