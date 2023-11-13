from django.db import models
from modeltrans.fields import TranslationField
from django.utils.translation import override


class Translations(models.Model):
    class Meta:
        verbose_name = "Traducció"
        verbose_name_plural = "Traduccions"

    identifier = models.CharField(
        max_length=100,
        null=False,
        blank=False,
        primary_key=True,
        verbose_name="Identificador",
    )
    text = models.TextField(null=True, blank=True, verbose_name="Text")
    i18n = TranslationField(fields=("text",))

    @classmethod
    def get_translations_dict(cls, lang):
        with override(lang):
            translations = {
                text.identifier: text.text_i18n for text in Translations.objects.all()
            }
            return translations
