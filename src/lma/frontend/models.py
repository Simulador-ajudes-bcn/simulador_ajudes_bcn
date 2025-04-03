from django.db import models
from modeltrans.fields import TranslationField
from django.utils.translation import override

CP_TERRES_DE_LEBRE = [
    "43500",
    "43511",
    "43512",
    "43513",
    "43514",
    "43515",
    "43516",
    "43519",
    "43520",
    "43540",
    "43550",
    "43370",
    "43530",
    "43559",
    "43558",
    "43560",
    "43570",
    "43580",
    "43592",
    "43593",
    "43594",
    "43595",
    "43596",
    "43597",
    "43740",
    "43746",
    "43747",
    "43748",
    "43749",
    "43750",
    "43780",
    "43781",
    "43782",
    "43783",
    "43784",
    "43785",
    "43786",
    "43787",
    "43790",
    "43791",
    "43792",
    "43870",
    "43877",
    "43878",
    "43894",
    "43895",
]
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

    @property
    def demarcation(self):
        if self.postal_code in CP_TERRES_DE_LEBRE:
            return "terres_de_lebre"
        elif self.name == "Barcelona":
            return "barcelona_ciutat"
        elif self.provincia == "Barcelona":
            return "barcelona_provincia"
        return self.provincia.lower()


class WealthValue(models.Model):
    class Meta:
        verbose_name = "Valor de patrimoni"
        ordering = ["max_numeric_value"]

    front_identifier = models.CharField(
        max_length=1, unique=True, null=False, verbose_name="Identificador de rang"
    )
    max_numeric_value = models.DecimalField(
        unique=True,
        max_digits=12,
        decimal_places=2,
        default=0,
        verbose_name="Màxim valor numéric",
    )

    @property
    def label(self):
        label_name = f"patrimoni_rang_{self.front_identifier}"
        label = Translations.objects.filter(identifier=label_name).first()
        if not label:
            return "❌"
        return label.text

    @property
    def min_numeric_value(self):
        values = [
            v.max_numeric_value
            for v in WealthValue.objects.order_by("max_numeric_value").all()
        ]
        current_idx = values.index(self.max_numeric_value)
        if current_idx == 0:
            return 0
        return values[current_idx - 1]
