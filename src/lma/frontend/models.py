from django.db import models
from modeltrans.fields import TranslationField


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
