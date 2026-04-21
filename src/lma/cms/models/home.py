from wagtail.models import Page, Locale
from wagtail.fields import StreamField
from wagtail.admin.panels import FieldPanel
from django.db import models
from wagtail import blocks
from wagtailmarkdown.blocks import MarkdownBlock
from .help_texts import markdown_text
from .before_simulation import BeforeSimulationPage
from .results import ResultsPage
from dashboard.views import PublicStatsView
from django.utils import translation
from django.utils.timezone import now


class CounterBlock(blocks.StructBlock):
    class Meta:
        template = "blocks/counter.html"

    number_simulations_text = blocks.CharBlock(label="Text pel número de simulacions")
    number_benefits_text = blocks.CharBlock(label="Text pel número d'ajudes")
    seconds = blocks.IntegerBlock(label="Segons que triga en completar")

    def get_context(self, struct_value, *args, **kwargs):
        context = super().get_context(struct_value, *args, **kwargs)
        current_stats = PublicStatsView().get_current_stats(
            current_language=translation.get_language()
        )
        this_year_stats = current_stats.stats_by_year.get(now().year, 0)
        context["number_simulations"] = this_year_stats
        context["number_benefits"] = current_stats.benefits
        return context


class RecoverSimulationBlock(blocks.StructBlock):
    class Meta:
        template = "blocks/recover.html"

    title = blocks.CharBlock(label="Títol de l'apartat")
    body = blocks.TextBlock(label="Text de l'apartat")
    label = blocks.CharBlock(label="Etiqueta pel text identificador de la simulació")
    button_text = blocks.CharBlock(label="Etiqueta pel butó")

    def get_context(self, struct_value, *args, **kwargs):
        context = super().get_context(struct_value, *args, **kwargs)
        current_language = translation.get_language()
        try:
            current_locale = Locale.objects.get(language_code=current_language)
        except Locale.DoesNotExist:
            # Fallback to default locale
            current_locale = Locale.get_default()
        context["results_page_url"] = (
            ResultsPage.objects.filter(locale=current_locale).first().url
        )
        return context


class CommonContentBox(blocks.StructBlock):
    title = blocks.CharBlock()
    icon = blocks.CharBlock(label="Icona", required=False)
    icon_is_image = blocks.BooleanBlock(label="La icona és una imatge?", required=False)
    page = blocks.PageChooserBlock(
        label="Pàgina interna",
        required=False,
        page_type=["cms.FaqPage", "cms.BenefitsListPage", "cms.BeforeSimulationPage"],
    )
    title_url = blocks.CharBlock(
        label="Enllaç",
        required=False,
        help_text="Si la pàgina interna no està indicada s'assignarà aquest enllaç al títol.",
    )  # TODO: , validators=[URLValidator(schemes=['http', 'https', ''])])
    modal_identifier = blocks.CharBlock(
        required=False,
        label="Identificador de modal que obre",
        help_text="Si la pàgina interna no està indicada, ni tampoc l'Enllaç, s'assignarà l'acció d'obrir el modal amb aquest identificador.",
    )
    body = MarkdownBlock(help_text=markdown_text)


class ModalContentBlock(blocks.StructBlock):
    class Meta:
        template = "blocks/modal.html"

    identifier = blocks.CharBlock(required=True, label="Identificador de modal")
    title = blocks.CharBlock()
    body = MarkdownBlock(help_text=markdown_text)


class HomePage(Page):
    max_count = 1
    subpage_types = [
        "FaqPage",
        "BeforeSimulationPage",
        "BenefitsListPage",
        "FormPage",
        "ResultsPage",
    ]

    name = models.CharField(
        max_length=255,
        verbose_name="Nom identificatiu de la pàgina",
        default=None,
        blank=True,
        null=True,
    )

    body = StreamField(
        [
            ("counter", CounterBlock()),
            ("recover", RecoverSimulationBlock()),
            ("boxes", blocks.ListBlock(CommonContentBox())),
            ("modals", blocks.ListBlock(ModalContentBlock())),
        ],
        block_counts={
            "counter": {"max_num": 1},
            "recover": {"max_num": 1},
            "boxes": {"max_num": 1},
            "modals": {"max_num": 1},
        },
        use_json_field=True,
        blank=True,
        null=True,
    )

    content_panels = Page.content_panels + [
        FieldPanel("name"),
        FieldPanel("body"),
    ]

    def get_admin_display_title(self):
        return self.name or super().get_admin_display_title()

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
