from wagtailmarkdown.fields import MarkdownField
from wagtail.admin.panels import FieldPanel
from .home import markdown_text
from modelcluster.fields import ParentalKey
from modelcluster.contrib.taggit import ClusterTaggableManager
from django.db import models
from taggit.models import TagBase, ItemBase
from wagtail.models import Page, Locale
from .before_simulation import BeforeSimulationPage
from django.utils import translation


class BenefitOrganizationManager(models.Model):
    class Meta:
        verbose_name = "Organisme gestor"
        verbose_name_plural = "Organismes gestors"

    name = models.CharField(max_length=255, unique=True)

    def __str__(self):
        return self.name


class BenefitCategory(TagBase):
    class Meta:
        verbose_name = "Categoria d'ajuda"
        verbose_name_plural = "Categories d'ajuda"

    name_es = models.CharField(
        max_length=100, verbose_name="Nom en espanyol", null=True, blank=True
    )
    name_en = models.CharField(
        max_length=100, verbose_name="Nom en anglés", null=True, blank=True
    )


class TaggedBenefit(ItemBase):
    tag = models.ForeignKey(
        BenefitCategory, related_name="tagged_blogs", on_delete=models.CASCADE
    )
    content_object = ParentalKey(
        "BenefitPage", on_delete=models.CASCADE, related_name="tagged_items"
    )


class BenefitPage(Page):
    parent_page_types = ["BenefitsListPage"]
    subpage_types = []

    tags = ClusterTaggableManager(
        through=TaggedBenefit, blank=True, verbose_name="Categoríes"
    )
    organization_manager = models.ForeignKey(
        BenefitOrganizationManager,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="benefits",
        verbose_name="Organisme gestor",
    )
    alternative_title = models.CharField(
        verbose_name="Títol alternatiu", blank=True, null=True
    )
    intro = MarkdownField(
        help_text=markdown_text,
        verbose_name="Text resum a la pàgina de llistat",
        null=True,
        blank=True,
        default=None,
    )
    update_date = models.DateField(
        verbose_name="Data d'actualització",
        null=True,
        blank=True,
        help_text="El sistema mostrarà el mes, no importa el dia escollit.",
    )
    description = MarkdownField(
        help_text=markdown_text,
        verbose_name="Encapçalament a la pàgina de l'ajuda",
        null=True,
        blank=True,
        default=None,
    )
    sheet = MarkdownField(
        help_text=markdown_text, default=None, null=True, verbose_name="Fitxa"
    )
    more_info = MarkdownField(
        help_text=markdown_text,
        default=None,
        null=True,
        blank=True,
        verbose_name="Més informació",
    )
    process_url = models.URLField(
        default=None, null=True, blank=True, verbose_name="URL de tramitació"
    )

    content_panels = Page.content_panels + [
        FieldPanel("tags"),
        FieldPanel("organization_manager"),
        FieldPanel("alternative_title"),
        FieldPanel("intro"),
        FieldPanel("update_date"),
        FieldPanel("description"),
        FieldPanel("sheet"),
        FieldPanel("more_info"),
        FieldPanel("process_url"),
    ]

    def get_context(self, request, *args, **kwargs):
        context = super().get_context(request, *args, **kwargs)
        current_language = translation.get_language()
        try:
            current_locale = Locale.objects.get(language_code=current_language)
        except Locale.DoesNotExist:
            # Fallback to default locale
            current_locale = Locale.get_default()
        return {
            "before_simulation_page": BeforeSimulationPage.objects.filter(
                locale=current_locale
            ).first(),
            **context,
        }
