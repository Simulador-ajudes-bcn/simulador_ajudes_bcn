from django.contrib import admin
from django.http import HttpResponseRedirect

from .models import Benefit
from importlib import resources
from pathlib import Path
import yaml
from django.templatetags.l10n import localize
from datetime import datetime
from cms.models.benefit import BenefitPage
from fastcore.xml import A, Span, Select, Option, Button, to_xml
from django.utils.safestring import SafeString
from django.urls import path
from django.urls import reverse


@admin.register(Benefit)
class BenefitsAdmin(admin.ModelAdmin):
    change_list_template = "simulations/admin/benefits_changelist.html"
    fields = [
        "code",
        "enabled",
        "secondary",
        "title",
        "title_es",
        "title_en",
        "page",
        "url_ca",
        "url_en",
        "url_es",
        "organization",
        "amount",
        "amount_es",
        "amount_en",
        "conditions",
        "conditions_es",
        "conditions_en",
        "from_date",
        "to_date",
        "type_defined",
        "results_section",
    ]
    readonly_fields = [
        "url_ca",
        "url_en",
        "url_es",
        "organization",
        "code",
        "type_defined",
    ]
    list_display = [
        "code",
        "get_data",
        "enabled",
        "is_primary",
        "has_title",
        "has_amount",
        "has_url",
        "has_conditions",
    ]
    # actions = ["my_action"]  #
    _openfisca_tests_path = None
    _existent_openfisca_tests = None
    _number_of_tests = {}

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "page":
            code = request.resolver_match.kwargs.get("object_id")
            current_obj = (
                Benefit.objects.filter(code=code.upper().replace("_5F", "_")).first()
                if code
                else None
            )

            if not current_obj.secondary:
                assigned_page_ids = Benefit.objects.exclude(
                    page__isnull=True
                ).values_list("page_id", flat=True)

                if current_obj and current_obj.page:
                    assigned_page_ids = assigned_page_ids.exclude(
                        page_id=current_obj.page.id
                    )

                kwargs["queryset"] = (
                    BenefitPage.objects.filter(locale__language_code="ca")
                    .exclude(id__in=assigned_page_ids)
                    .order_by("title")
                )
            else:
                kwargs["queryset"] = BenefitPage.objects.filter(
                    locale__language_code="ca"
                ).order_by("title")

        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def get_data(self, obj):
        if obj is None:
            return None
        conditions = obj.conditions
        from_date = obj.from_date and localize(obj.from_date)
        to_date = obj.to_date and localize(obj.to_date)
        return SafeString(
            f"<b>{obj.title or ''}</b><br>Condicions: {conditions or '-'}, Des del: {from_date or '-'}, Fins al: {to_date or '-'}"
        )

    get_data.short_description = "Informació de l'ajuda"

    def url_ca(self, obj):
        if obj is None or obj.page is None:
            return "-"
        page = obj.page
        return "-" if page is None else SafeString(to_xml(A(page.url, href=page.url)))

    url_ca.short_description = "URL (CA)"

    def type_defined(self, obj):
        if obj is None or obj.page is None:
            return "-"
        return {
            "persona": "Individual",
            "unitat_de_convivencia": "Unitat de Convivencia",
        }.get(obj.openfisca_definition["entity"], "Unknown")

    type_defined.short_description = "Tipus programat"

    def get_url_for_language(self, benefit, lang):
        if benefit is None or benefit.page is None:
            return "-"

        page = (
            benefit.page.get_translations().filter(locale__language_code=lang).first()
        )
        if page is None:
            selector = Select(
                *[
                    Option(
                        page.title,
                        value=reverse(
                            "admin:link-benefit-page",
                            args=(
                                benefit.pk,
                                page.pk,
                            ),
                        ),
                    )
                    for page in BenefitPage.objects.filter(locale__language_code=lang)
                    .order_by("title")
                    .all()
                ],
                id=f"linker-page-selector-{lang}",
            )
            button = Button(
                "Enllaça",
                style="margin-left: 1rem;",
                type="button",
                onclick=f"window.location = (confirm('S\\'enllaçarà aquesta pàgina. Segur?') && document.getElementById('linker-page-selector-{lang}').value) || window.location",
            )
            return to_xml(Span(selector, button))

        return "-" if page is None else SafeString(to_xml(A(page.url, href=page.url)))

    def url_es(self, obj):
        return self.get_url_for_language(obj, "es")

    url_es.short_description = "URL (ES)"

    def url_en(self, obj):
        return self.get_url_for_language(obj, "en")

    url_en.short_description = "URL (EN)"

    def link_benefit_page(self, request, benefit_pk, page_to_link, *args, **kwargs):
        code = benefit_pk.upper().replace("_5F", "")
        benefit = Benefit.objects.filter(code=code).first()
        page = BenefitPage.objects.filter(pk=page_to_link).first()
        page.translation_key = benefit.page.translation_key
        page.save()
        return HttpResponseRedirect(
            redirect_to=reverse("admin:simulations_benefit_change", args=(code,))
        )

    def organization(self, obj):
        if obj is None or obj.page is None:
            return "-"
        org = obj.page.organization_manager
        return None if org is None else org.name

    organization.short_description = "Organisme gestor"

    def is_primary(self, obj):
        if obj is None:
            return None
        return "✅" if not obj.secondary else "❌"

    is_primary.short_description = "Primaria"

    def has_title(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.title_es), bool(obj.title_en))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_title.short_description = "Té títol"

    def has_amount(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.amount_es), bool(obj.amount_en))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_amount.short_description = "Té quantitat"

    def has_url(self, obj):
        if obj is None or obj.page is None:
            return "❌"
        page_es = obj.page.get_translations().filter(locale__language_code="es").count()
        page_en = obj.page.get_translations().filter(locale__language_code="en").count()
        langs = (bool(page_es), bool(page_en))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_url.short_description = "Té pàgina"

    def has_conditions(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.conditions_es), bool(obj.conditions_en))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_conditions.short_description = "Té condicions"

    @property
    def openfisca_test_path(self):
        if self._openfisca_tests_path is None:
            with resources.path("openfisca_barcelona", "tests") as a:
                self._openfisca_tests_path = a
        return self._openfisca_tests_path

    @property
    def existent_openfisca_tests(self):
        if self._existent_openfisca_tests is None:
            files = Path(self.openfisca_test_path).joinpath("benefits/").glob("*.yaml")
            self._existent_openfisca_tests = [f.stem for f in files]
        return self._existent_openfisca_tests

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "link_page/<benefit_pk>/<page_to_link>",
                self.admin_site.admin_view(self.link_benefit_page),
                name="link-benefit-page",
            ),
        ]
        return urls + custom_urls

    def number_of_tests(self, obj):
        from simulations import tax_benefit_system_data

        def n_tests_for_formulas(tests, formulas):
            date_formulas = [
                (datetime.strptime(formula, "%Y-%m-%d").date(), formula)
                for formula in formulas
            ]
            date_formulas.sort(reverse=True, key=lambda x: x[0])
            tested_formulas = {formula: "❌" for _, formula in date_formulas}
            for test in tests:
                period = datetime.strptime(test["period"], "%Y-%m").date()
                for formula, str_formula in date_formulas:
                    if period > formula:
                        current = tested_formulas[str_formula]
                        current = 0 if current == "❌" else current
                        tested_formulas[str_formula] = current + 1
                        break

            return tested_formulas

        files = self.existent_openfisca_tests
        code = obj.code.replace("_", "-")

        if code not in self._number_of_tests.keys():
            look_for = code.replace("-", "_")
            if look_for not in tax_benefit_system_data["formulas"].keys():
                self._number_of_tests[code] = {}
            else:
                formulas = tax_benefit_system_data["formulas"][look_for]
                if code not in files:
                    self._number_of_tests[code] = n_tests_for_formulas([], formulas)
                else:
                    with (
                        Path(self.openfisca_test_path)
                        .joinpath(f"benefits/{code}.yaml")
                        .open() as f
                    ):
                        tests = yaml.load(f, Loader=yaml.Loader)
                        self._number_of_tests[code] = n_tests_for_formulas(
                            tests, formulas
                        )
        values = [
            f"<b>{formula}</b>: {tests}"
            for formula, tests in self._number_of_tests[code].items()
        ]
        return SafeString("<br>".join(values))

    number_of_tests.short_description = "Tests realitzats"
