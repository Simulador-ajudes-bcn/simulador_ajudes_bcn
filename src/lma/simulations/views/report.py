from lesmevesajudes.generic_views import PdfView
from simulations.schemas.schemas import InputFormSchema, PersonaSchema, ResidenciaSchema
from django.http.response import Http404
from storage import storage
from django.conf import settings
from typing import Dict, Optional
from frontend.models import Translations, WealthValue
from dataclasses import dataclass, field
import typing as t
from django.utils import formats
import math
from simulations.parsers import unfiltered_keys_in_custodia_data
from simulations.views.simulations import BenefitsParserMixin
from django.utils.translation import override
from pathlib import Path
from django.templatetags.l10n import localize
from markdown import markdown
from cms.models.results import ResultsPage
from wagtail.models import Locale
from .simulations import SimulationsView


"""
The aim of this module is to create a report for a simulation. 

Tables: The aesthetics of the report is based on tables. So a Table class is here to help you 
create that visual structure.
Records are those columns after the first one in the table.
Record fields are the first column rows of the table. This first column identifies the record value 
showing a name.

* If you need to convert or translate from a non readable value to a readable one add a function 
helper
* If you want to explicitly exclude fields from your tables, just find the list table_EXCLUDE_FIELDS
* If you want to add new fields to your table which are composed from others, just find the list 
table_EXTRA_FIELDS
* If you do not want to show a record name using its field name but another one that fits better 
look for the dictionary KEY_CONVERSION
* VALUES_PREFIX and VALUES_SUFIX are constant string values for being shown before or after the 
record value 
* If you do not want to use the given value but another one, there is an equivalence table in form 
of record_name: dictionary_equivalences in VALUE_CONVERSION_DICT 
* If the conversion you need to do is not direct you will need a helper function to transform one 
value to another. Find the equivalences dictionary for each field in VALUE_CONVERSION_FUNC
* Do not try to translate a value if it's required, just use the VALUE_TRANSLATION_REQUIRED list
* If the value is a number, you probably need to give it a human readable form. Add its field to the 
LOCALIZE_VALUES list

"""


MAX_COLUMN_PER_TABLE = 5  # Which column number is the limit before splitting a table


@dataclass(frozen=True)
class Table:
    title: str = field(default="")
    logo: str = field(default="")  # Image or icon shown with the title
    subtitle: str = field(default="")
    top_left_cell: str = field(default="")  # Title for the records field name column
    header_labels: t.List[str] = field(default_factory=list)
    left_labels: t.List[str] = field(
        default_factory=list
    )  # Record fields (first column)
    columns: t.List[t.List[str]] = field(default_factory=list)  # Column values
    add_headers: bool = field(default=True)
    no_rows_text: str = field(default="")  # Empty value

    def check(self):
        # This raises an exception if your table built is wrong
        wrong_columns = [
            len(column) != len(self.left_labels) for column in self.columns
        ]
        if any(wrong_columns):
            raise Exception("Column rows do not match")

        if len(self.columns) != len(self.header_labels):
            raise Exception("Headers and columns do not match")

    @property
    def headers(self):
        return [self.top_left_cell] + self.header_labels

    @property
    def rows(self):
        rows = []
        for idx, label in enumerate(self.left_labels):
            row = [label]
            for column in self.columns:
                row.append(column[idx])
            rows.append(row)
        return rows

    def split(self, max_columns):
        """
        Having a large table, this method allows you to split it into several setting the
        max_columns that one table must have.
        """
        if not self.columns:
            return [self]
        n_tables = math.ceil(len(self.columns) / max_columns)
        return [
            Table(
                title=self.title,
                logo=self.logo,
                subtitle=self.subtitle,
                top_left_cell=self.top_left_cell,
                header_labels=[
                    labels[:]
                    for labels in self.header_labels[
                        i * max_columns : (i * max_columns) + max_columns
                    ]
                ],
                left_labels=self.left_labels[:],
                columns=[
                    column[:]
                    for column in self.columns[
                        i * max_columns : (i * max_columns) + max_columns
                    ]
                ],
                add_headers=self.add_headers,
            )
            for i in range(n_tables)
        ]


# FUNCTION HELPERS ------------------------------------------------------------
# The next functions are helpers to find those right values for non-standard
# value fields


def get_nom_titular(value, params):
    if value in [
        "no_conviu",
        "una_persona_que_no_conviu",
        "no-conviu",
        "una-persona-que-no-conviu",
        "no-gas",
        "no-llum",
        "no-aigua",
    ]:
        value = value.replace("-", "_")
        translations = params["translations"]
        return translations[value]
    simulation = params["simulation"]
    return simulation.persones[value].nom if value in simulation.persones.keys() else value


def get_anys(value, params):
    translations = params["translations"]
    anys = translations["anys"]
    return f"{value} {anys}"


def get_relacio_parentiu(value, params):
    if value in ["altres", "cap"]:
        return value
    context = "feminine" if params["current_item"]["sexe"] == "dona" else "masculine"
    return f"{value}_{context}"


def get_carnet_familia_nombrosa(value, params):
    simulation = params["simulation"]
    current_item = params["current_item"]
    for family in simulation.families:
        keys = unfiltered_keys_in_custodia_data(family.dict())
        if current_item["id"] not in keys:
            continue
        return family.te_carnet_familia_numerosa
    return None


def get_carnet_familia_monoparental(value, params):
    simulation = params["simulation"]
    current_item = params["current_item"]
    for family in simulation.families:
        keys = unfiltered_keys_in_custodia_data(family.dict())
        if current_item["id"] not in keys:
            continue
        return family.te_carnet_monoparental
    return None


def get_custodia(value, params):
    simulation = params["simulation"]
    current_item = params["current_item"]
    translations = params["translations"]
    for family in simulation.families:
        keys = unfiltered_keys_in_custodia_data(family.dict())
        current_id = current_item["id"]
        if current_id not in keys:
            continue
        if current_id not in family.custodies.keys():
            return "-"
        conversion = {
            "no_conviu": translations.get("una_persona_que_no_conviu", ""),
            "ningu_mes": translations.get("ningu_mes", ""),
        }
        values = family.custodies[current_item["id"]].dict().values()
        end_values = []
        for value in values:
            if value in conversion.keys():
                end_values.append(conversion[value])
            else:
                end_values.append(simulation.persones[value].nom)
        return ", ".join(end_values)

    return "-"


def get_wealth_value(value, params):
    wealth_value = WealthValue.objects.get(pk=value)
    return wealth_value.label_i18n


# -----------------------------------------------------------------------------

# Fields that we do not want into the "persones" table
PERSONES_EXCLUDE_FIELDS = [
    "id",
    "nom",
    "is_the_person_in_front_of_the_computer",
    "municipi_atm",
    "situacio_laboral_init",
    "ingressos_bruts_ultims_sis_mesos",
]

# Fields which are not on the persona schema but should be found.
PERSONES_EXTRA_FIELDS = [
    "carnet_familia_nombrosa",
    "carnet_familia_monoparental",
    "custodia",
]
RESIDENCIA_EXCLUDE_FIELDS = [
    "demarcacio_de_lhabitatge",
    "zona_de_lhabitatge",
    "max_valor_de_patrimoni",
    "min_valor_de_patrimoni",
]

# For searching for another different keys instead of the given one. ℹ️ For record field names
KEY_CONVERSION = {
    "sentirse_sol_masculine": "sentirse_sol_third_masculine",
    "sentirse_sol_feminine": "sentirse_sol_third_feminine",
    "titular_contracte_de_lloguer_id": "titular_contracte_de_lloguer_help",
    "titular_hipoteca_id": "titular_hipoteca_help",
    "titular_habitatge_id": "titular_habitatge_help",
    "porta_dos_anys_o_mes_empadronat_a_catalunya": "porta_dos_anys_o_mes_empadronat_a_catalunya_third",
    "membre_de_familia_reagrupada": "membre_de_familia_reagrupada_third",
    "es_una_persona_divorciada": "es_una_persona_divorciada_third",
    "municipi_empadronament": "municipi_empadronament_third",
    "anys_empadronat_a_barcelona": "anys_empadronat_a_barcelona_third",
    "esta_o_ha_estat_en_erto": "es_troba_en_erto_third",
    "inscrit_com_a_demandant_docupacio_mes_de_12_mesos": "inscrit_com_a_demandant_docupacio_mes_de_12_mesos_third",
    "ha_fet_irpf": "ha_fet_irpf_report",
    "te_certificat_irpf": "te_certificat_irpf_report",
    "ingressos_bruts_ultims_sis_mesos": "ingressos_bruts_ultims_sis_mesos_third",
    "percep_prestacio_menys_de_1080": "percep_prestacio_menys_de_1080_third",
    "percep_prestacions_incompatibles_amb_la_feina": "percep_prestacions_incompatibles_amb_la_feina_third",
    "percep_ajut_serveis_socials_municipals": "percep_ajut_serveis_socials_municipals_third",
    "en_els_ultims_12_mesos_ha_fet_baixa_voluntaria_de_la_feina": "en_els_ultims_12_mesos_ha_fet_baixa_voluntaria_de_la_feina_third",
    "ha_treballat_a_l_estranger_6_mesos_i_ha_retornat_en_els_ultims_12_mesos": "ha_treballat_a_l_estranger_6_mesos_i_ha_retornat_en_els_ultims_12_mesos_third",
    "te_algun_grau_de_discapacitat_reconegut": "te_algun_grau_de_discapacitat_reconegut_third",
    "te_algun_grau_de_dependencia_reconegut": "te_algun_grau_de_dependencia_reconegut_third",
    "victima_violencia_de_genere": "victima_violencia_de_genere_third",
    "victima_violencia_domestica": "victima_violencia_domestica_third",
    "beneficiari_de_prestacio_residencial": "beneficiari_de_prestacio_residencial_third",
    "ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada": "ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada_one",
    "relacio_de_parentiu_amb_el_propietari": "relacio_de_parentiu_amb_el_propietari_one",
    "tinc_alguna_propietat_a_part_habitatge_habitual": "tinc_alguna_propietat_a_part_habitatge_habitual_one",
    "tinc_alguna_propietat_a_part_habitatge_habitual_i_disposo_dusdefruit": "tinc_alguna_propietat_a_part_habitatge_habitual_i_disposo_dusdefruit_one",
    "relacio_habitatge": "situacio_respecte_habitatge",
    "carnet_familia_nombrosa": "te_carnet_familia_numerosa",
    "carnet_familia_monoparental": "te_carnet_monoparental",
    "percep_prestacio_menys_de_salari_minim": "percep_prestacio_menys_de_salari_minim_third",
    "anys_empadronat_a_catalunya": "anys_empadronat_a_catalunya_third",
    "is_pregnant": "embarac",
    "esgotat_prestacio_contributiva": "esgotat_prestacio_contributiva_third",
}

VALUES_PREFIX = {}

# Characters to append to values for these giving keys.
VALUES_SUFFIX = {
    "grau_discapacitat": "%",
    "ingressos_bruts_ultims_sis_mesos": " €",
    "ingressos_bruts": " €",
    "import_del_lloguer": " €",
    "import_deute_en_el_pagament_del_lloguer": " €",
    "import_de_la_hipoteca": " €",
    "import_deute_en_el_pagament_hipoteca": " €",
    "ingressos_bruts_persones_no_unitat_familiar": " €",
    "ingressos_bruts_ultims_dos_mesos": " €",
}

# Dictionary keys are those fields from a given record. Dictionary values are another dict which
# makes the desired override of the value, from a given value to the desired one
VALUE_CONVERSION_DICT = {
    "demarcacio_de_lhabitatge": {
        "barcelona_ciutat": "barcelona",
    },
    "municipi_empadronament": {
        "barcelona": "barcelona",
        "municipis_atm": "municipis_atm",
        "altres": "altres_municipis_catalans",
        "empadronat_a_esp": "empadronat_a_esp",
        "no_empadronat_a_esp": "no_empadronat_a_esp",
    },
    "relacio_habitatge": {
        "llogater": "visc_de_lloguer",
        "propietari": "habitatge_en_propietat",
        "no_en_te": "no_te_habitatge_fix",
        "cessio": "habitatge_en_cessio_dus",
    },
    "sexe": {"home": "masculi", "dona": "femeni"},
    "relacio_parentiu": {"altres": "altres_familiars", "cap": "cap_relacio_parentiu"},
    "situacio_laboral": {
        "treball_compte_propi": "treball_compte_propi",
        "treball_compte_daltri_jornada_complerta": "treball_per_compte_daltri",
        "treball_compte_daltri_jornada_parcial": "altri_jornada_parcial",
        "aturat": "aturat_third",
        "tasques_de_la_llar": "tasques_de_llar",
        "estudiant": "estudiant",
        "jubilat": "jubilat",
        "altres": "altres_situacions",
    },
    "vida_independent": {
        0: "vida_independent_no",
        1: "vida_independent_1",
        2: "vida_independent_2",
    },
}
VALUE_CONVERSION_FUNC = {
    "grau_dependencia": lambda x, _: f"dependencia_grau_{x}",
    "valor_de_patrimoni": get_wealth_value,
    "titular_contracte_de_lloguer_id": get_nom_titular,
    "titular_hipoteca_id": get_nom_titular,
    "titular_habitatge_id": get_nom_titular,
    "edat": get_anys,
    "anys_empadronat_a_barcelona": get_anys,
    "relacio_parentiu": get_relacio_parentiu,
    "carnet_familia_nombrosa": get_carnet_familia_nombrosa,
    "carnet_familia_monoparental": get_carnet_familia_monoparental,
    "custodia": get_custodia,
    "titular_contracte_de_llum": get_nom_titular,
    "titular_contracte_daigua": get_nom_titular,
    "titular_contracte_de_gas": get_nom_titular,
}
LOCALIZE_VALUES = [
    "ingressos_bruts_ultims_sis_mesos",
    "ingressos_bruts_ultims_dos_mesos",
    "ingressos_bruts",
    "import_del_lloguer",
    "import_deute_en_el_pagament_del_lloguer",
    "import_de_la_hipoteca",
    "import_deute_en_el_pagament_hipoteca",
    "ingressos_bruts_persones_no_unitat_familiar",
]

# Those values (by key) which require being translated.
VALUE_TRANSLATION_REQUIRED = [
    "situacio_laboral",
    "grau_dependencia",
    "titular_contracte_lloguer_temps_empadronat",
    "titular_hipoteca_temps_empadronat",
    "titular_habitatge_temps_empadronat",
    "zona_de_lhabitatge",
    "municipi_empadronament",
    "tipus_document_identitat",
    "valor_de_patrimoni",
]


class ReportSimulationView(PdfView):
    """
    This view can only be obtained from a GET method. It already mounts a PDF file and returns it.
    You mainly need to set the template path.
    """

    template_name = "simulations/report/report.html"
    simulation: Optional[InputFormSchema] = None
    benefits: Optional[t.List[t.Dict[str, str]]] = None
    translations: Dict[str, str] = dict()
    simulation_id: str = ""

    def get_main_persona_id(self):
        """
        Returns the id of the person who is doing the simulation.
        """
        persones = self.simulation.persones.items()
        for key, persona in persones:
            if persona.is_the_person_in_front_of_the_computer:
                return key
        return None

    def get_report_keys(self, item_list, all_fields, exclude_fields):
        """
        Obtains valid keys for the dict. Valid keys are those from PERSONES_FIELD_ORDER with valid
        value in some persona values
        """
        keys_with_values = set(
            [
                key
                for item in item_list
                for key, value in item.dict().items()
                if value is not None
            ]
        )
        fields = [field for field in all_fields if field not in exclude_fields]
        return [key for key in fields if key in keys_with_values]

    def get_report_label(self, key, context):
        """
        It gives a report label for a field (key). The context (a suffix applied to the key) will
        resolve between several options (ex. masculine or feminine).
        This key will be look up on the translations' dictionary. To do that this function tries to
        find it first by adding the suffix "_report" to the key. This suffix allows you to give a
        priority to a translation.
        """
        translation_keys = [
            f"{key}{key}_{context}_report",
            f"{key}_report",
            f"{key}_{context}",
            f"{key}_title",
            key,
        ]
        if key in KEY_CONVERSION.keys():
            new_key = KEY_CONVERSION[key]
            translation_new_keys = [
                f"{new_key}_{context}_report",
                f"{new_key}_report",
                f"{new_key}_{context}",
                f"{new_key}_title",
                new_key,
            ]
            translation_keys = [
                t_key for t_key in translation_new_keys
            ] + translation_keys
        for translation_key in translation_keys:
            value = self.translations.get(translation_key, None)
            if value:
                return value
        return key

    def get_report_value(
        self,
        key,
        value,
        has_translation,
        translation_suffix="",
        bool_true_repr="✓",
        bool_false_repr="✕",
        set_label=False,
        **conversion_function_args,
    ):
        """
        Computes the value for the given record.
        """

        if value is None and key not in PERSONES_EXTRA_FIELDS:
            return "-"
        if key in VALUE_CONVERSION_DICT:
            k_dict = VALUE_CONVERSION_DICT[key]
            value = k_dict.get(value, value)
            has_translation = True
        if key in VALUE_CONVERSION_FUNC.keys():
            value = VALUE_CONVERSION_FUNC[key](
                value,
                dict(
                    simulation=self.simulation,
                    translations=self.translations,
                    **conversion_function_args,
                ),
            )
        if type(value) == bool and not set_label:
            value = bool_true_repr if value else bool_false_repr
            has_translation = False
        if key in LOCALIZE_VALUES:
            value = formats.localize(value, use_l10n=True)
            has_translation = False
        if value and has_translation:
            value = (
                self.translations.get(f"{value}_{translation_suffix}_report", None)
                or self.translations.get(f"{value}_report", None)
                or self.translations.get(f"{value}_{translation_suffix}", None)
                or self.translations.get(value, None)
                or value
            )
        prefix = VALUES_PREFIX.get(key, "")
        suffix = VALUES_SUFFIX.get(key, "")
        return f"{prefix}{value}{suffix}"

    def get_report_values(self, item_dict, keys, **kwargs):
        """
        Will return values (those selected by "keys" parameter) for a person or unitat de
        convivencia record stored in item_dict. For that, this function calls get_report_value,
        adding extra parameters from the given kwargs
        """
        requires_translation = lambda key: key in VALUE_TRANSLATION_REQUIRED
        translation_suffix = (
            "masculine"
            if "sexe" in item_dict and item_dict["sexe"] == "home"
            else "feminine"
        )
        return [
            self.get_report_value(
                key=key,
                value=item_dict.get(key, None),
                has_translation=requires_translation,
                translation_suffix=translation_suffix,
                current_item=item_dict,
                **kwargs,
            )
            for key in keys
        ]

    def get_allow_html(self, request, *args, **kwargs):
        return settings.ALLOW_HTML_REPORT

    def get_filename(self, request, *args, **kwargs):
        return f"report_{self.simulation_id}"

    def get_translation(self, identifier):
        text = Translations.objects.filter(identifier=f"{identifier}_report").first()
        text = text and text.text_i18n
        if text or text == "":
            return text
        text = Translations.objects.filter(identifier=identifier).first()
        text = text and text.text_i18n
        if text or text == "":
            return text
        return identifier

    def get_report_context(self):
        count_masculine = sum(
            [
                1
                for persona in self.simulation.persones.values()
                if persona.sexe == "home"
            ]
        )
        count_femenine = sum(
            [
                1
                for persona in self.simulation.persones.values()
                if persona.sexe != "home"
            ]
        )
        contexts = {count_masculine: "masculine", count_femenine: "feminine"}
        who_wins = max(count_femenine, count_masculine)
        return contexts[who_wins]

    def get_persons_table(self, context):
        append_keys = PERSONES_EXTRA_FIELDS if self.simulation.families else []
        person_keys = (
            self.get_report_keys(
                item_list=self.simulation.persones.values(),
                all_fields=PersonaSchema.__fields__,
                exclude_fields=PERSONES_EXCLUDE_FIELDS,
            )
            + append_keys
        )
        person_labels = [self.get_report_label(key, context) for key in person_keys]
        main_persona_id = self.get_main_persona_id()
        persones_ids = [main_persona_id] + [
            key for key in self.simulation.persones.keys() if key != main_persona_id
        ]
        persones_names = [self.simulation.persones[key].nom for key in persones_ids]

        persones_dicts = [self.simulation.persones[key].dict() for key in persones_ids]
        persones_values = [
            self.get_report_values(person_dict, person_keys)
            for person_dict in persones_dicts
        ]

        persones_benefits = list(
            set(
                [
                    benefit["title"]
                    for benefit in self.benefits
                    if benefit["target"] in persones_ids
                ]
            )
        )
        benefits_by_person = {
            key: [
                benefit["title"]
                for benefit in self.benefits
                if benefit["target"] == key
            ]
            for key in persones_ids
        }
        benefits_dicts = [
            {
                benefit: benefit in benefits_by_person[key]
                for benefit in persones_benefits
            }
            for key in persones_ids
        ]
        benefits_values = [
            self.get_report_values(benefit_dict, persones_benefits, bool_false_repr="-")
            for benefit_dict in benefits_dicts
        ]

        persones_logo_path = Path(__file__).parent.parent.joinpath(
            "static/report/persones.png"
        )
        # resultats_logo_path = Path(__file__).parent.parent.joinpath(
        #     "static/report/resultats.png"
        # )

        persones_table = Table(
            title=self.get_translation("Unitat familiar"),
            logo=self.get_object_path(persones_logo_path),
            subtitle=self.get_translation("persones_desc_report"),
            top_left_cell=self.get_translation("Persones"),
            header_labels=persones_names,
            left_labels=person_labels,
            columns=persones_values,
        )
        persones_benefits_table = (
            Table(
                title="",
                logo="",
                subtitle="",
                top_left_cell=self.get_translation("Persones"),
                header_labels=persones_names,
                left_labels=persones_benefits,
                columns=benefits_values,
                no_rows_text="",
            )
            if persones_benefits
            else Table(
                title="",
                logo="",
                subtitle="",
                add_headers=False,
                left_labels=[],
                columns=[],
                no_rows_text="",
            )
        )
        return persones_table, persones_benefits_table, len(persones_benefits)

    def get_unitat_convivencia_table(self, context):
        uc_keys = self.get_report_keys(
            item_list=[self.simulation.residencia],
            all_fields=ResidenciaSchema.__fields__,
            exclude_fields=RESIDENCIA_EXCLUDE_FIELDS,
        )
        uc_labels = [self.get_report_label(key, context) for key in uc_keys]

        uc_benefits = list(
            set(
                [
                    benefit["title"]
                    for benefit in self.benefits
                    if benefit["target"] == "unitat_de_convivencia"
                ]
            )
        )

        residencia_dict = self.simulation.residencia.dict()

        residencia_benefits_dict = {
            benefit["title"]: benefit["target"] == "unitat_de_convivencia"
            for benefit in self.benefits
        }

        uc_values = self.get_report_values(residencia_dict, uc_keys)
        uc_benefits_values = self.get_report_values(
            residencia_benefits_dict, uc_benefits, bool_false_repr="-"
        )

        # uc_logo_path = Path(__file__).parent.parent.joinpath("static/report/uc.png")
        # resultats_logo_path = Path(__file__).parent.parent.joinpath(
        #     "static/report/resultats.png"
        # )

        uc_table = Table(
            title="",
            logo="",
            subtitle="",
            left_labels=uc_labels,
            columns=[uc_values],
            add_headers=False,
        )
        uc_benefits_table = Table(
            title="",
            logo="",
            subtitle=""
            if not uc_benefits
            else self.get_translation("uc_benefits_subtitle"),
            left_labels=uc_benefits,
            columns=[uc_benefits_values],
            add_headers=False,
            no_rows_text="",
        )
        return uc_table, uc_benefits_table, len(uc_benefits)

    def get_summary_value(self, obj, value_key):
        value = obj.get(value_key)
        if not value or value == "altres":
            return None
        translation_suffix = (
            "masculine" if "sexe" in obj and obj["sexe"] == "home" else "feminine"
        )
        if func := VALUE_CONVERSION_FUNC.get(value_key):
            return func(value, dict(translations=self.translations, current_item=obj))
        if value_key in VALUE_TRANSLATION_REQUIRED:
            return self.get_report_value(
                key=value_key,
                value=obj.get(value_key, None),
                has_translation=True,
                translation_suffix=translation_suffix,
                current_item=obj,
            )
        if value_key in KEY_CONVERSION.keys():
            return [
                KEY_CONVERSION.get(value_key),
                f"{KEY_CONVERSION.get(value_key)}_{translation_suffix}",
            ]
        return None

    def t(self, v):
        text = Translations.objects.filter(identifier=v).first()
        return (text and text.text_i18n) or v

    def format_summary_earnings_data(self, simulation):
        # Format residence income
        res_income = simulation.simulation.get("residencia", {}).get(
            "ingressos_bruts", 0
        )
        formatted_res_income = f"{res_income:.0f}"

        # Build output
        parts = [f"{formatted_res_income} €"]

        # Add persona income details if they exist
        persones = simulation.simulation.get("persones", {})
        for persona_id, persona in persones.items():
            persona_income = persona.get("ingressos_bruts_ultims_dos_mesos")
            if persona_income:
                formatted_persona_income = f"{persona_income:.0f}"
                parts.append(
                    f" ({self.t('Ingressos dels 2 darrers mesos')}: {formatted_persona_income} €)"
                )

        return "".join(parts)

    def join_summary_falues(self, values):
        def get_text(v):
            if type(v) is list:
                for cur in v:
                    text = Translations.objects.filter(identifier=cur).first()
                    if text:
                        return text.text_i18n
                return ""
            return self.t(v)

        filtered = [
            get_text(v).lower().replace("?", "") for v in values if v is not None
        ]
        return f"{', '.join(filtered)}."

    def get_other_summary_values(self, simulation):
        families = simulation.simulation.get("families", [])
        te_carnet_familia_nombrosa = any(
            [family.get("te_carnet_familia_nombrosa", False) for family in families]
        )
        te_carnet_familia_monoparental = any(
            [family.get("te_carnet_familia_monoparental", False) for family in families]
        )

        s_familia_nombrosa = self.t("") if te_carnet_familia_nombrosa else None
        s_familia_monoparental = self.t("") if te_carnet_familia_monoparental else None

        residencia = simulation.simulation.get("residencia", {})
        patrimoni_value = residencia.get("valor_de_patrimoni")

        return self.join_summary_falues(
            [
                f"{self.t('patrimoni')} {get_wealth_value(patrimoni_value, None)}",
                s_familia_nombrosa,
                s_familia_monoparental,
            ]
        )

    def get_housing_summary_values(self, simulation):
        res = simulation.simulation.get("residencia", {})

        # Get relation type with fallback
        relacio = res.get("relacio_habitatge", "")
        output = self.t(relacio)

        # Add postal code
        codi_postal = res.get("codi_postal_habitatge")
        if codi_postal:
            output += f" ({self.t('codi postal')}: {codi_postal})"

        # Add rent/mortgage
        import_lloguer = res.get("import_del_lloguer")
        if import_lloguer:
            output += f", {self.t('import')} {import_lloguer} €/{self.t('mes')}"
        else:
            import_hipoteca = res.get("import_de_la_hipoteca")
            if import_hipoteca:
                output += (
                    f", {self.t('quota hipoteca')} {import_hipoteca} €/{self.t('mes')}"
                )

        # Add debt info
        deute_lloguer = res.get("existeix_deute_en_el_pagament_del_lloguer")
        import_deute_lloguer = res.get("import_deute_en_el_pagament_del_lloguer")

        deute_hipoteca = res.get("existeix_deute_en_el_pagament_de_la_hipoteca")
        import_deute_hipoteca = res.get("import_deute_en_el_pagament_hipoteca")

        if deute_lloguer and import_deute_lloguer:
            output += f", {self.t("amb deutes d'habitatge")} ({import_deute_lloguer} €)"
        elif deute_hipoteca and import_deute_hipoteca:
            output += (
                f", {self.t("amb deutes d'habitatge")} ({import_deute_hipoteca} €)"
            )
        else:
            output += f", {self.t("sense deutes d'habitatge")}"

        return output + "."

    def get_simulation_url(self, lang, simulation_id):
        try:
            current_locale = Locale.objects.get(language_code=lang)
        except Locale.DoesNotExist:
            # Fallback to default locale
            current_locale = Locale.get_default()
        results_page_url = ResultsPage.objects.filter(locale=current_locale).first().url
        path = f"{results_page_url}simulation/{simulation_id}"
        return SimulationsView.get_absolute_url(path, request=self.request)

    def get_context(self, request, *args, **kwargs):
        try:
            self.simulation_id = kwargs["simulation_id"]
            simulation = storage.recover(self.simulation_id)
            if not simulation:
                raise Http404()

            self.translations = Translations.get_translations_dict(kwargs["lang"])
            self.simulation = InputFormSchema(**simulation.simulation)
            with override(kwargs["lang"]):
                self.benefits = BenefitsParserMixin().get_given_benefits(
                    simulation.result
                )

                context = self.get_report_context()
                (
                    persones_table,
                    persones_benefits_table,
                    persones_benefits,
                ) = self.get_persons_table(context)
                (
                    uc_table,
                    uc_benefits_table,
                    uc_benefits,
                ) = self.get_unitat_convivencia_table(context)
                simulation_date = localize(simulation.created_at.date())
                identificacio_simulacio_text = self.get_translation(
                    "identificador_simulacio"
                )

                resultats_logo_path = Path(__file__).parent.parent.joinpath(
                    "static/report/resultats.png"
                )
                pagina_text = self.get_translation("pagina_de")
                pagina_of_text = self.get_translation("de_pagina_de")
                total_benefits = persones_benefits + uc_benefits
                resultats_logo = resultats_logo_path
                benefits_title = self.get_translation("resultats")
                benefits_text = (
                    self.get_translation("benefits_subtitle")
                    if bool(total_benefits)
                    else self.get_translation("no_benefits")
                )

            persones_tables = persones_table.split(max_columns=MAX_COLUMN_PER_TABLE)
            persones_benefits_tables = persones_benefits_table.split(
                max_columns=MAX_COLUMN_PER_TABLE
            )
            benefit_tables = persones_benefits_tables + [uc_benefits_table]
            simulation_tables = persones_tables + [uc_table]
            logo_ajuntament_path = Path(__file__).parent.parent.joinpath(
                "static/report/logo.png"
            )
            logo_lma_path = Path(__file__).parent.parent.joinpath(
                "static/report/logo_lma.png"
            )

            with override(kwargs["lang"]):
                summary_persones_keys = [
                    "edat",
                    "relacio_parentiu",
                    "tipus_document_identitat",
                    "situacio_laboral",
                    "inscrit_com_a_demandant_docupacio_mes_de_12_mesos",
                    "porta_dos_anys_o_mes_empadronat_a_catalunya",
                    "grau_discapacitat",
                    "grau_dependencia",
                    "victima_violencia_de_genere",
                    "victima_violencia_domestica",
                ]
                translated_summary = dict(
                    persones={
                        persona["nom"]: self.join_summary_falues(
                            [
                                self.get_summary_value(persona, key)
                                for key in summary_persones_keys
                            ]
                        )
                        for persona in simulation.simulation["persones"].values()
                    },
                    # earnings=None if not simulation.simulation["residencia"]["ingressos_bruts"] else (self.t("Ingresos bruts"), self.format_summary_earnings_data(simulation)),
                    housing=(
                        self.t("Habitatge"),
                        self.get_housing_summary_values(simulation),
                    ),
                    other=(
                        self.t("Altres dades"),
                        self.get_other_summary_values(simulation),
                    ),
                )
                translated_footer = markdown(self.get_translation("footer"))



            return dict(
                benefit_tables=benefit_tables,
                simulation_tables=simulation_tables,
                logo=self.get_object_path(logo_ajuntament_path),
                logo_lma=self.get_object_path(logo_lma_path),
                simulation=simulation,
                simulation_date=simulation_date,
                identificador_simulacio_text=identificacio_simulacio_text,
                pagina_text=pagina_text,
                pagina_of_text=pagina_of_text,
                benefits_logo=resultats_logo,
                benefits_title=benefits_title,
                benefits_text=benefits_text,
                footer=translated_footer,
                summary=translated_summary,
                simulation_url=self.get_simulation_url(kwargs["lang"] or "ca", self.simulation_id)
            )
        except Http404 as e:
            raise e
        except Exception as e:
            pass  # TODO: Decide what to do here
