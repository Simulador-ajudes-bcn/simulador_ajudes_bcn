from django.contrib import admin
from .models import Benefit, Category, Organisation, WealthValue
from importlib import resources
from pathlib import Path
import yaml
from django.utils.safestring import SafeString
from django.templatetags.l10n import localize
from datetime import datetime


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    fields = ["name"]


@admin.register(Organisation)
class OrganisationAdmin(admin.ModelAdmin):
    fields = ["name"]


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
        "amount",
        "amount_es",
        "amount_en",
        "url",
        "url_es",
        "url_en",
        "conditions",
        "conditions_es",
        "conditions_en",
        "from_date",
        "to_date",
        "organisation",
        "categories",
    ]
    readonly_fields = ["code"]
    list_display = [
        "code",
        "get_data",
        "enabled",
        "is_primary",
        "has_title",
        "has_amount",
        "has_url",
        "has_conditions",
        "number_of_tests",
    ]
    # actions = ["my_action"]  #
    _openfisca_tests_path = None
    _existent_openfisca_tests = None
    _number_of_tests = {}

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

    def is_primary(self, obj):
        if obj is None:
            return None
        return "✅" if not obj.secondary else "❌"

    is_primary.short_description = "Primaria"

    def has_title(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.title), bool(obj.title_es))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_title.short_description = "Té títol"

    def has_amount(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.amount), bool(obj.amount_es))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_amount.short_description = "Té quantitat"

    def has_url(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.url), bool(obj.url_es))
        repr = ["✅" if l else "❌" for l in langs]
        return " ".join(repr)

    has_url.short_description = "Té enllaç"

    def has_conditions(self, obj):
        if obj is None:
            return None
        langs = (bool(obj.conditions), bool(obj.conditions_es))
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
                    with Path(self.openfisca_test_path).joinpath(
                        f"benefits/{code}.yaml"
                    ).open() as f:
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


@admin.register(WealthValue)
class WealthValueAdmin(admin.ModelAdmin):
    fields = ["front_identifier", "max_numeric_value"]
    list_display = ["front_identifier", "max_numeric_value"]
