from django.db import models
from modeltrans.fields import TranslationField
from django.utils.translation import override
from django.core.validators import MinValueValidator
from .schemas import FormSchema
from django_pydantic_field import SchemaField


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

    label = models.CharField(
        max_length=50,
        unique=False,
        blank=True,
        null=False,
        verbose_name="Etiqueta que es mostrarà a la llista",
        default="",
    )
    persons = models.IntegerField(
        null=False,
        verbose_name="Pel número de persones",
        validators=[MinValueValidator(limit_value=1)],
        default=0,
    )
    max_numeric_value = models.DecimalField(
        unique=False,
        max_digits=12,
        decimal_places=2,
        default=0,
        verbose_name="Màxim valor numéric",
        help_text="Afegeix el número de persones i aquest valor, que correspón al valor més gran del rang. El "
        "sistema muntarà la taula a partir de tots els valors corresponent al mateix número de "
        "persones. Per fer comparacions amb els topalls corresponents a les diferents ajudes s'agafarà "
        "el valor mínim (trobat en aquesta taula de rangs). En el formulari es mostrarà l'etiquete "
        "corresponent per cada ítem segons el número de persones introduït.",
    )
    i18n = TranslationField(fields=("label",))

    @property
    def min_numeric_value(self):
        values = [
            v.max_numeric_value
            for v in WealthValue.objects.filter(persons=self.persons)
            .order_by("max_numeric_value")
            .all()
        ]
        current_idx = values.index(self.max_numeric_value)
        if current_idx == 0:
            return 0
        return values[current_idx - 1]

    @classmethod
    def get_key_persons(cls, persons):
        """
        Donat un nombre de persones (persons), aquesta funció troba quin és
        el valor pel qual buscar el rang.
        Aquest valor de persones pels rangs sempre serà el mateix si té
        correspondència i si no, el valor més gran de tots els menors.
        """
        num_persons = list(
            set(
                wv["persons"]
                for wv in WealthValue.objects.values("persons").order_by("persons")
            )
        )
        if persons in num_persons:
            return persons
        key_persons = 0
        for num in num_persons:
            if num > persons:
                break
            key_persons = num
        return key_persons

    def __str__(self):
        return f"{self.label} ({self.min_numeric_value} - {self.max_numeric_value})"


class Survey(models.Model):
    class Meta:
        ordering = ("-version",)

    version = models.BigIntegerField(unique=True)
    pinned = models.BooleanField(default=False)
    published = models.BooleanField(default=False)
    name = models.CharField(max_length=255, null=True, blank=False, default=None)
    form = SchemaField(schema=FormSchema, default=dict)
    created_on = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        # Version is always set here, taking the maximum value of that field
        max_version = Survey.objects.aggregate(models.Max("version"))["version__max"]
        self.version = (max_version or 0) + 1

        # There can only be one published survey
        if self.published:
            Survey.objects.filter(published=True).exclude(pk=self.pk).update(
                published=False
            )

        super().save(*args, **kwargs)

        # Excluding pinned and published, there should not be more than 100 surveys
        unpinned_unpublished = Survey.objects.filter(
            pinned=False, published=False
        ).order_by("-version")
        count = unpinned_unpublished.count()
        if count > 100:
            surveys_to_delete = unpinned_unpublished[100:]
            Survey.objects.filter(pk__in=[s.pk for s in surveys_to_delete]).delete()
