from django.db import models
from .schemas.schemas import BenefitResult
from modeltrans.fields import TranslationField
from cms.models.benefit import BenefitPage
from simulations import get_tax_benefit_system_data


class ResultsSection(models.TextChoices):
    individual = "individual", "Individual"
    housing = "housing", "Habitatge"
    family = "family", "Unitat familiar"
    programmed = "programmed", "Segons programació"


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
    conditions = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        verbose_name="Condicions",
    )
    enabled = models.BooleanField(default=True, verbose_name="Activa")
    from_date = models.DateField(null=True, blank=True, verbose_name="Des del")
    to_date = models.DateField(null=True, blank=True, verbose_name="Fins al")
    i18n = TranslationField(fields=("title", "amount", "conditions"))
    secondary = models.BooleanField(
        default=False,
        verbose_name="Implementació auxiliar",
        help_text="Si està marcat significa que no és una ajuda, sinó una implementació secundaria.",
    )
    page = models.ForeignKey(
        BenefitPage,
        blank=True,
        null=True,
        verbose_name="Pàgina",
        on_delete=models.SET_NULL,
        related_name="benefit",
        limit_choices_to={},
    )
    results_section = models.CharField(
        max_length=20,
        blank=False,
        null=False,
        choices=ResultsSection.choices,
        verbose_name="Secció de resultats",
        help_text="Les ajudes es programen per individu o per unitat de convivència. Les ajudes programades per UC no podràn ser assignades individualment.",
        default=ResultsSection.programmed,
    )

    def get_results_section(self):
        if self.results_section == ResultsSection.programmed:
            definition = self.openfisca_definition
            section = {
                "persona": ResultsSection.individual,
                "unitat_de_convivencia": ResultsSection.family,
            }[definition["entity"]]
        else:
            section = self.results_section
        return section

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
            url=(self.page and self.page.url) or "",
            target=target,
            section=self.get_results_section(),
            tags=[tag.name for tag in self.page.tags.all()],
            description=self.page.intro,
            organization_manager=self.page.organization_manager
            and self.page.organization_manager.name,
            process_url=self.page.process_url,
            **extra,
        )

    @property
    def openfisca_definition(self):
        benefits = get_tax_benefit_system_data()["benefits"]
        return benefits[self.code]

    @classmethod
    def get_benefit_result(cls, code, target):
        try:
            benefit = Benefit.objects.select_related("page").get(code=code)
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
                section="unknown",
            )

    def __str__(self):
        return f"{self.code}: {self.title or ''}"
