from django.db import models
from .schemas.schemas import BenefitResult
from modeltrans.fields import TranslationField


class Benefit(models.Model):
    class Meta:
        verbose_name = "Ajuda"
        verbose_name_plural = "Ajudes"

    code = models.CharField(
        max_length=50, null=False, blank=False, primary_key=True, verbose_name="codi"
    )
    title = models.CharField(max_length=200, null=True, blank=True, verbose_name="Nom")
    amount = models.CharField(
        max_length=100, null=True, blank=True, verbose_name="Quantitat a mostrar"
    )
    url = models.CharField(max_length=200, null=True, blank=True, verbose_name="Enllaç")
    conditions = models.CharField(
        max_length=200, null=True, blank=True, verbose_name="Condicions"
    )
    enabled = models.BooleanField(default=True)
    i18n = TranslationField(fields=("title", "amount", "url", "conditions"))

    def to_result(self, target):
        return BenefitResult(
            code=self.code,
            title=self.title or self.code,
            amount=self.amount or "?€",
            url=self.url or "",
            conditions=self.conditions or "",
            target=target,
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
