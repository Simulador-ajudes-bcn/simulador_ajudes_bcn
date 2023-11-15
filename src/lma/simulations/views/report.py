from lesmevesajudes.generic_views import PdfView
from simulations.schemas.schemas import InputFormSchema, OpenfiscaResultSchema
from django.http.response import Http404
from storage import storage
from django.conf import settings
from typing import Dict, Optional
from frontend.models import Translations


PERSONES_FIELD_ORDER = [
    "edat",
    "sexe",
    "relacio_parentiu",
    "grau_discapacitat",
    "municipi_empadronament",
    "tipus_document_identitat",
    "es_una_persona_divorciada",
    "anys_empadronat_a_barcelona",
    "membre_de_familia_reagrupada",
    "es_escolaritzat_entre_P3_i_4rt_ESO",
    "beneficiari_de_prestacio_residencial",
    "is_the_person_in_front_of_the_computer",
    "te_algun_grau_de_dependencia_reconegut",
    "te_algun_grau_de_discapacitat_reconegut",
    "porta_dos_anys_o_mes_empadronat_a_catalunya",
]
PERSONES_FIELD_ANSWER_TRANSLATION_REQUIRED = []
VALUES_PREFIX = {}
VALUES_SUFFIX = {"grau_discapacitat": "%"}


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

    def get_persona_keys(self):
        # Obtains valid keys for the dict. Valid keys are those from PERSONES_FIELD_ORDER with valid value in some persona values
        keys_with_values = set(
            [
                key
                for persona in self.simulation.persones.values()
                for key, value in persona.dict().items()
                if value is not None
            ]
        )
        return [key for key in PERSONES_FIELD_ORDER if key in keys_with_values]

    def get_report_label(self, key):
        # TODO: Add translation context if required
        return (
            self.translations.get(f"{key}_report", None)
            or self.translations.get(key, None)
            or key
        )

    def get_report_value(self, key, value, has_translation):
        if value and has_translation:
            value = (
                self.translations.get(f"{value}_report", None)
                or self.translations.get(value, None)
                or value
            )
        prefix = VALUES_PREFIX.get(key, "")
        suffix = VALUES_SUFFIX.get(key, "")
        return f"{prefix}{value}{suffix}"

    def get_persona_values(self, persona_id, persona_keys):
        persona = self.simulation.persones[persona_id].dict()
        return [
            self.get_report_value(
                key,
                persona.get(key, None),
                key in PERSONES_FIELD_ANSWER_TRANSLATION_REQUIRED,
            )
            for key in persona_keys
        ]

    def get_unitat_convivencia_content(self):
        return dict()

    def get_families_content(self):
        return dict()

    def get_allow_html(self, request, *args, **kwargs):
        return settings.ALLOW_HTML_REPORT

    def get_filename(self, request, *args, **kwargs):
        return f"report_{self.simulation_id}"

    def get_persons_data(self):
        person_keys = self.get_persona_keys()
        person_labels = [self.get_report_label(key) for key in person_keys]
        main_persona_id = self.get_main_persona_id()
        persones_names = [self.simulation.persones[main_persona_id].nom] + [
            self.simulation.persones[key].nom
            for key in self.simulation.persones.keys()
            if key != main_persona_id
        ]
        main_persona_values = self.get_persona_values(main_persona_id, person_keys)
        persones_values = [main_persona_values] + [
            self.get_persona_values(key, person_keys)
            for key in self.simulation.persones.keys()
            if key != main_persona_id
        ]
        persones_content = [
            [values[i] for values in persones_values]
            for i in range(len(person_labels))
        ]
        return person_labels, persones_names, persones_content

    def get_context(self, request, *args, **kwargs):
        try:
            self.simulation_id = kwargs["simulation_id"]
            simulation = storage.recover(self.simulation_id)
            if not simulation:
                raise Http404()

            self.translations = Translations.get_translations_dict(kwargs["lang"])
            self.simulation = InputFormSchema(**simulation.simulation)
            self.result = OpenfiscaResultSchema(**simulation.result)

            unitat_convivencia_content = self.get_unitat_convivencia_content()
            families_content = self.get_families_content()

            person_labels, persones_names, persones_content = self.get_persons_data()

            return dict(
                names=persones_names,
                persones_labels=person_labels,
                persones_values=persones_content,
                unitat_convivencia=unitat_convivencia_content,
                families=families_content,
            )
        except Http404 as e:
            raise e
        except Exception as e:
            pass  # TODO: Decide what to do here
