from django.db import models
from .schemas.schemas import BenefitResult
from modeltrans.fields import TranslationField


class Organisation(models.Model):
    class Meta:
        verbose_name = "Organisme"
        verbose_name_plural = "Organismes"

    name = models.CharField(max_length=50, null=False, blank=False, unique=True)

    def __str__(self):
        return self.name


class Category(models.Model):
    class Meta:
        verbose_name = "Categoria"
        verbose_name_plural = "Categories"

    name = models.CharField(max_length=50, null=False, blank=False, unique=True)

    def __str__(self):
        return self.name


class Benefit(models.Model):
    class Meta:
        verbose_name = "Ajuda"
        verbose_name_plural = "Ajudes"
        ordering = ["code"]

    code = models.CharField(
        max_length=50, null=False, blank=False, primary_key=True, verbose_name="Codi"
    )
    title = models.CharField(max_length=200, null=True, blank=True, verbose_name="Nom")
    amount = models.CharField(
        max_length=100, null=True, blank=True, verbose_name="Quantitat a mostrar"
    )
    url = models.CharField(max_length=200, null=True, blank=True, verbose_name="Enllaç")
    conditions = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        verbose_name="Condicions",
    )
    enabled = models.BooleanField(default=True, verbose_name="Activa")
    from_date = models.DateField(null=True, blank=True, verbose_name="Des del")
    to_date = models.DateField(null=True, blank=True, verbose_name="Fins al")
    i18n = TranslationField(fields=("title", "amount", "url", "conditions"))
    secondary = models.BooleanField(
        default=False,
        verbose_name="Implementació auxiliar",
        help_text="Si està marcat significa que no és una ajuda, sinó una implamentació secundaria.",
    )
    organisation = models.ForeignKey(
        Organisation,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        verbose_name="Organisme",
    )
    categories = models.ManyToManyField(
        Category,
        blank=True,
        verbose_name="Categoríes",
    )

    def to_result(self, target):
        extra = {}
        if self.conditions is not None:
            extra["conditions"] = self.conditions_i18n
        if self.to_date is not None:
            extra["to_date"] = str(self.to_date)
        if self.from_date is not None:
            extra["from_date"] = str(self.from_date)

        return BenefitResult(
            code=self.code,
            title=self.title_i18n or self.code,
            amount=self.amount_i18n or "",
            url=self.url_i18n or "",
            target=target,
            **extra,
        )

    @classmethod
    def get_benefit_result(cls, code, target):
        try:
            benefit = Benefit.objects.get(code=code)
            if not benefit.enabled:
                return None
            return benefit.to_result(target)
        except Benefit.DoesNotExist:
            return BenefitResult(
                code=code,
                title=code,
                amount=code,
                url=code,
                conditions=code,
                target=target,
            )

    def __str__(self):
        return f"{self.code}: {self.title or ''}"


class WealthValue(models.Model):
    class Meta:
        verbose_name = "Valor de patrimoni"
        ordering = ["max_numeric_value"]

    front_identifier = models.CharField(max_length=1, unique=True, null=False, verbose_name="Identificador")
    max_numeric_value = models.DecimalField(unique=True, max_digits=12, decimal_places=2, default=0, verbose_name="Màxim valor numéric")
