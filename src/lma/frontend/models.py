from django.db import models
from modeltrans.fields import TranslationField
from django.utils.translation import override


PROVINCIES_CAT = ["Tarragona", "Barcelona", "Girona", "Lleida"]
PROVINCIES_CAT_CHOICES = (
    (
        e,
        e,
    )
    for e in PROVINCIES_CAT
)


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


class Municipi(models.Model):
    class Meta:
        verbose_name = "Municipi"
        verbose_name_plural = "Municipis"
        ordering = ["name"]
        unique_together = ("name", "provincia", "postal_code")

    name = models.CharField(
        max_length=100, blank=False, null=False, verbose_name="Municipi"
    )
    provincia = models.CharField(
        max_length=50,
        choices=PROVINCIES_CAT_CHOICES,
        blank=False,
        null=False,
        verbose_name="Província",
    )
    comarca = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Comarca",
    )
    postal_code = models.CharField(
        max_length=5, blank=False, null=False, verbose_name="Codi Postal", db_index=True
    )
    is_atm = models.BooleanField(default=False, verbose_name="És a l'ATM")

    def __str__(self):
        return f"{self.name}, {self.comarca}, {self.provincia}"

