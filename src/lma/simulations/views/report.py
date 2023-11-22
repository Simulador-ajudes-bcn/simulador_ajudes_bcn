from lesmevesajudes.generic_views import PdfView
from simulations.schemas.schemas import InputFormSchema, OpenfiscaResultSchema
from django.http.response import Http404
from storage import storage
from django.conf import settings
from typing import Dict, Optional
from frontend.models import Translations
from dataclasses import dataclass, field
import typing as t
from simulations.schemas.schemas import PersonaSchema, ResidenciaSchema
import math


@dataclass
class Table:
    top_left_cell: str = field(default="")
    header_labels: t.List[str] = field(default_factory=list)
    left_labels: t.List[str] = field(default_factory=list)
    columns: t.List[t.List[str]] = field(default_factory=list)
    add_headers: bool = field(default=True)

    def check(self):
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
        n_tables = math.ceil(len(self.columns) / max_columns)
        return [
            Table(
                top_left_cell=self.top_left_cell,
                header_labels=self.header_labels[:],
                left_labels=self.left_labels[:],
                columns=[
                    column[:] for column in self.columns[i * max_columns : max_columns]
                ],
            )
            for i in range(n_tables)
        ]


PERSONES_EXCLUDE_FIELDS = ["id", "nom", "is_the_person_in_front_of_the_computer"]
RESIDENCIA_EXCLUDE_FIELDS = []
KEY_CONVERSION = {
    "sentirse_sol_masculine": "sentirse_sol_third_masculine",
    "sentirse_sol_feminine": "sentirse_sol_third_feminine",
}
VALUE_TRANSLATION_REQUIRED = ["situacio_laboral", "grau_dependencia"]
VALUES_PREFIX = {}
VALUES_SUFFIX = {"grau_discapacitat": "%"}
VALUE_CONVERSION_FUNC = {"grau_dependencia": lambda x: f"dependencia_grau_{x}"}


class ReportSimulationView(PdfView):
    template_name = "simulations/report/report.html"
    simulation: Optional[InputFormSchema] = None
    result: Optional[OpenfiscaResultSchema] = None
    translations: Dict[str, str] = dict()
    simulation_id: str = ""

    def get_main_persona_id(self):
        persones = self.simulation.persones.items()
        for key, persona in persones:
            if persona.is_the_person_in_front_of_the_computer:
                return key
        return None

    def get_persona_keys(self, item_list, all_fields, exclude_fields):
        # Obtains valid keys for the dict. Valid keys are those from PERSONES_FIELD_ORDER with valid value in some persona values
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
        translation_keys = [
            f"{key}_{context}_report",
            f"{key}_report",
            f"{key}_{context}",
            f"{key}_title",
            key,
        ]
        translation_keys = [
            KEY_CONVERSION[t_key]
            for t_key in translation_keys
            if t_key in KEY_CONVERSION.keys()
        ] + translation_keys
        for translation_key in translation_keys:
            value = self.translations.get(translation_key, None)
            if value:
                return value
        return key

    def get_report_value(self, key, value, has_translation, translation_suffix=""):
        if value is None:
            return ""
        if key in VALUE_CONVERSION_FUNC.keys():
            value = VALUE_CONVERSION_FUNC[key](value)
        if type(value) == bool:
            value = "si" if value else "no"
            has_translation = True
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

    def get_report_values(self, item_dict, keys):
        return [
            self.get_report_value(
                key, item_dict.get(key, None), key in VALUE_TRANSLATION_REQUIRED
            )
            for key in keys
        ]

    def get_allow_html(self, request, *args, **kwargs):
        return settings.ALLOW_HTML_REPORT

    def get_filename(self, request, *args, **kwargs):
        return f"report_{self.simulation_id}"

    def get_persones_context(self):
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

    def get_persons_table(self):
        person_keys = self.get_persona_keys(
            item_list=self.simulation.persones.values(),
            all_fields=PersonaSchema.__fields__,
            exclude_fields=PERSONES_EXCLUDE_FIELDS,
        )
        person_context = self.get_persones_context()
        person_labels = [
            self.get_report_label(key, person_context) for key in person_keys
        ]
        main_persona_id = self.get_main_persona_id()
        persones_names = [self.simulation.persones[main_persona_id].nom] + [
            self.simulation.persones[key].nom
            for key in self.simulation.persones.keys()
            if key != main_persona_id
        ]
        main_persona_values = self.get_report_values(
            self.simulation.persones[main_persona_id].dict(), person_keys
        )
        persones_values = [main_persona_values] + [
            self.get_report_values(self.simulation.persones[key].dict(), person_keys)
            for key in self.simulation.persones.keys()
            if key != main_persona_id
        ]
        return Table(
            top_left_cell="",
            header_labels=persones_names,
            left_labels=person_labels,
            columns=persones_values,
        )

    def get_unitat_convivencia_table(self):
        uc_keys = self.get_persona_keys(
            item_list=[self.simulation.residencia],
            all_fields=ResidenciaSchema.__fields__,
            exclude_fields=RESIDENCIA_EXCLUDE_FIELDS,
        )
        uc_labels = [self.get_report_label(key, "") for key in uc_keys]
        uc_values = self.get_report_values(self.simulation.residencia.dict(), uc_keys)
        return Table(left_labels=uc_labels, columns=[uc_values], add_headers=False)

    def get_context(self, request, *args, **kwargs):
        try:
            self.simulation_id = kwargs["simulation_id"]
            simulation = storage.recover(self.simulation_id)
            if not simulation:
                raise Http404()

            self.translations = Translations.get_translations_dict(kwargs["lang"])
            self.simulation = InputFormSchema(**simulation.simulation)
            self.result = OpenfiscaResultSchema(**simulation.result)

            unitat_convivencia_table = self.get_unitat_convivencia_table()

            persones_table = self.get_persons_table()
            persones_tables = persones_table.split(max_columns=3)

            return dict(
                persones_tables=persones_tables,
                unitat_convivencia_table=unitat_convivencia_table,
            )
        except Http404 as e:
            raise e
        except Exception as e:
            pass  # TODO: Decide what to do here
