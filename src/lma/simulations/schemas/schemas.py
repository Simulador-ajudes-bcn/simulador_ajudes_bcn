from pydantic import BaseModel, Field, validator, root_validator
from enum import Enum
import typing as t
from datetime import datetime
from frontend.models import Municipi, WealthValue


class Language(Enum):
    CAT = "ca"
    ESP = "es"
    EN = "en"


InputFormType = t.TypeVar("InputFormType")


def ensure_valid_int(cls, v: t.Any, field: Field) -> t.Any:
    if field.type_ is int and type(v) is str and v is not None:
        v = float(v.replace(",", ".").replace(" ", "").replace("-", ""))
        return int(v)
    return v


def ensure_ingressos(cls, v: t.Any, field: Field) -> t.Any:
    if (
        field.type_ is float
        and type(v) is str
        and v is not None
        and field.alias.startswith("ingressos")
    ):
        v = v.strip().replace(",", ".").replace(" ", "").replace("-", "")
        v = 0 if v == "." else float(v)
    if type(v) is float:
        return round(v, 2)
    return v


class BenefitResult(BaseModel):
    code: str
    title: str
    amount: str
    url: str
    target: str
    conditions: t.Optional[str] = Field(default=None)
    to_date: t.Optional[str] = Field(default=None)
    from_date: t.Optional[str] = Field(default=None)
    tags: t.List[str] = Field(default_factory=list)
    process_url: t.Optional[str] = Field(default=None)
    section: str
    description: t.Optional[str]
    organization_manager: t.Optional[str]

    def period(self):
        now = datetime.now()

        benefit_from = None
        benefit_to = None

        if self.from_date:
            benefit_from = datetime.strptime(self.from_date, "%Y-%m-%d")

        if self.to_date:
            benefit_to = datetime.strptime(self.to_date, "%Y-%m-%d")

        if benefit_from is None:
            return "permanent"
        elif benefit_from <= now <= benefit_to:
            return "active"
        elif now > benefit_to:
            return "outOfPeriodNextUnknown"
        elif now < benefit_from:
            return "outOfPeriodNextKnown"
        else:
            return "outOfPeriodNextUnknown"


class BenefitResultSections(BaseModel):
    collective_sections: t.Dict[str, t.List[BenefitResult]] = Field(
        default_factory=dict
    )
    individual_sections: t.Dict[str, t.List[BenefitResult]] = Field(
        default_factory=dict
    )

    individual_names: t.Dict[str, str] = Field(default_factory=dict)
    collective_names: t.Dict[str, str] = Field(default_factory=dict)

    @staticmethod
    def fill_from_list(benefit_results: t.List[BenefitResult]):
        sections = BenefitResultSections()
        for benefit in benefit_results:
            if benefit is None:
                continue
            sections._add_benefit(benefit)
        return sections

    def _add_benefit(self, benefit: BenefitResult) -> None:
        if benefit.section == "individual":
            self._add_to_dict(benefit, self.individual_sections, benefit.target)
        else:
            self._add_to_dict(benefit, self.collective_sections, benefit.section)

    def _add_to_dict(self, benefit: BenefitResult, dict_instance, key):
        if key not in dict_instance:
            dict_instance[key] = []

        if not any(current.code == benefit.code for current in dict_instance[key]):
            dict_instance[key].append(benefit)

    @property
    def without_benefits(self):
        return (
            len(list(self.collective_sections.values()))
            + len(list(self.individual_sections.values()))
            == 0
        )


class PersonaSchema(BaseModel):
    id: t.Optional[str] = Field(default=None)
    nom: t.Optional[str] = Field(default=None)
    sexe: t.Optional[str] = Field(default=None)
    relacio_parentiu: t.Optional[str] = Field(default=None)
    edat: t.Optional[int] = Field(default=None)
    tipus_document_identitat: t.Optional[str] = Field(default=None)
    porta_dos_anys_o_mes_empadronat_a_catalunya: t.Optional[bool] = Field(default=None)
    anys_empadronat_a_catalunya: t.Optional[int] = Field(default=None)
    membre_de_familia_reagrupada: t.Optional[bool] = Field(default=None)
    es_una_persona_divorciada: t.Optional[bool] = Field(default=None)
    municipi_empadronament: t.Optional[str] = Field(default=None)
    anys_empadronat_a_barcelona: t.Optional[int] = Field(default=None)
    codi_postal_empadronament: t.Optional[str] = Field(default=None)
    municipi_atm: t.Optional[bool] = Field(default=False)
    situacio_laboral_init: t.Optional[str] = Field(default=None)
    situacio_laboral: t.Optional[str] = Field(default=None)
    esta_o_ha_estat_en_erto: t.Optional[bool] = Field(default=None)
    inscrit_com_a_demandant_docupacio: t.Optional[bool] = Field(default=None)
    inscrit_com_a_demandant_docupacio_mes_de_12_mesos: t.Optional[bool] = Field(
        default=None
    )
    en_els_ultims_12_mesos_ha_fet_baixa_voluntaria_de_la_feina: t.Optional[bool] = (
        Field(default=None)
    )
    ha_treballat_a_l_estranger_6_mesos: t.Optional[bool] = Field(default=None)
    ha_treballat_a_l_estranger_6_mesos_i_ha_retornat_en_els_ultims_12_mesos: t.Optional[
        bool
    ] = Field(default=None)
    ha_fet_irpf: t.Optional[bool] = Field(default=False)
    te_certificat_irpf: t.Optional[bool] = Field(default=False)
    ingressos_bruts: t.Optional[float] = Field(default=None)
    ingressos_bruts_ultims_dos_mesos: t.Optional[float] = Field(default=None)
    gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio: t.Optional[bool] = Field(
        default=None
    )
    esgotat_prestacio_contributiva: t.Optional[bool] = Field(default=None)
    duracio_prestacio_esgotada: t.Optional[str] = Field(default=None)
    percep_prestacio_menys_de_salari_minim: t.Optional[bool] = Field(default=None)
    percep_prestacions_incompatibles_amb_la_feina: t.Optional[bool] = Field(
        default=None
    )
    percep_ajut_serveis_socials_municipals: t.Optional[bool] = Field(default=None)
    prove_de_centre_tutelat: t.Optional[bool] = Field(default=None)
    vida_independent: t.Optional[int] = Field(default=None)
    alta_ss_12_mesos: t.Optional[bool] = Field(default=None)
    te_algun_grau_de_discapacitat_reconegut: t.Optional[bool] = Field(default=None)
    grau_discapacitat: t.Optional[int] = Field(default=None)
    te_algun_grau_de_dependencia_reconegut: t.Optional[bool] = Field(default=None)
    grau_dependencia: t.Optional[int] = Field(default=None)
    mobilitat_reduida: t.Optional[bool] = Field(default=None)
    victima_violencia_de_genere: t.Optional[bool] = Field(default=None)
    victima_violencia_domestica: t.Optional[bool] = Field(default=None)
    es_escolaritzat_entre_P3_i_4rt_ESO: t.Optional[bool] = Field(default=None)
    es_orfe_dels_dos_progenitors: t.Optional[bool] = Field(default=None)
    beneficiari_de_prestacio_residencial: t.Optional[bool] = Field(default=None)
    sentirse_sol: t.Optional[bool] = Field(default=None)
    is_the_person_in_front_of_the_computer: t.Optional[bool] = Field(default=None)
    estudis_propers: t.Optional[str] = Field(default=None)
    estudis_necessitat_especifica: t.Optional[str] = Field(default=None)
    estudis_actuals: t.Optional[str] = Field(default=None)
    tipus_vehicle: t.Optional[str] = Field(default=None)

    validate_ints = validator("*", pre=True, allow_reuse=True)(ensure_valid_int)
    validate_ingressos = validator("*", pre=True, allow_reuse=True)(ensure_ingressos)

    def __init__(self, **data):
        super().__init__(**data)
        self.__fields_set__.add("municipi_atm")
        self.__fields_set__.add("porta_dos_anys_o_mes_empadronat_a_catalunya")
        self.__fields_set__.add("ingressos_bruts_ultims_sis_mesos")
        # To understand this, take a look when setting municipi_atm in the root validator... But,
        # basically, if you do not add as set files then, when parsed, it cleans the input. So
        # these fields do not appear.

    @root_validator
    def fill_deprecated_values(cls, values):
        if anys_empadronat_a_catalunya := values.get("anys_empadronat_a_catalunya"):
            values["porta_dos_anys_o_mes_empadronat_a_catalunya"] = (
                anys_empadronat_a_catalunya >= 2
            )

        ingressos_bruts_ultims_dos_mesos = values.get(
            "ingressos_bruts_ultims_dos_mesos"
        )
        ingressos_bruts_ultims_sis_mesos = values.get(
            "ingressos_bruts_ultims_sis_mesos"
        )
        ingressos_bruts_ultims_sis_mesos = (
            round(ingressos_bruts_ultims_sis_mesos, 2)
            if type(ingressos_bruts_ultims_sis_mesos) is float
            else ingressos_bruts_ultims_sis_mesos
        )
        ingressos_bruts_ultims_dos_mesos = (
            round(ingressos_bruts_ultims_dos_mesos, 2)
            if type(ingressos_bruts_ultims_dos_mesos) is float
            else ingressos_bruts_ultims_dos_mesos
        )

        if (
            ingressos_bruts_ultims_dos_mesos is not None
            and ingressos_bruts_ultims_sis_mesos is None
        ):
            values["ingressos_bruts_ultims_sis_mesos"] = round(
                ingressos_bruts_ultims_dos_mesos * 3, 2
            )
        elif (
            ingressos_bruts_ultims_dos_mesos is None
            and ingressos_bruts_ultims_sis_mesos is not None
        ):
            values["ingressos_bruts_ultims_dos_mesos"] = round(
                ingressos_bruts_ultims_sis_mesos / 3, 2
            )
        else:
            values["ingressos_bruts_ultims_sis_mesos"] = 0
            values["ingressos_bruts_ultims_dos_mesos"] = 0

        # I have been thinking about where to place this. To add it into the PersonaSchema would
        #  override its value if it's passed. To add it in the parser would have forced me to
        #  add a dependency to models. I did not want here that dependence either. I decided to
        #  let parsers just for moving data and converting a datatype to another, here is the data
        #  cleaning and a forecast for not given data. To deduce if is a municipi_atm is a forecast.
        if values.get("municipi_empadronament") in [
            "empadronat_a_esp",
            "no_empadronat_a_esp",
        ]:
            values["municipi_atm"] = False
        elif codi_postal := values.get("codi_postal_empadronament"):
            municipi = Municipi.objects.filter(postal_code=codi_postal).first()
            values["municipi_atm"] = municipi and municipi.is_atm
            # It is required to add this into the __fields_set__ list; if not it won't appear when
            #  generate a dict excluding unset values. I do it into the __init__ of this class.
        else:
            values["municipi_atm"] = False

        return values


# TODO: The next variables are read from Openfisca but they never come from the form as they are not
#  being asked:
#  ingressat_en_centre_penitenciari
#  ha_estat_beneficiari_de_les_tres_rai_anteriors
#  ha_estat_beneficiari_de_la_rai_en_els_ultims_12_mesos
#  beneficiari_ajuts_per_violencia_de_genere


class CustodiaSchema(BaseModel):
    primer: str
    segon: str


class FamiliaSchema(BaseModel):
    te_carnet_familia_numerosa: t.Optional[bool] = Field(default=None)
    te_carnet_monoparental: t.Optional[bool] = Field(default=None)
    custodies: t.Dict[str, CustodiaSchema] = Field(default_factory=dict)


class ResidenciaSchema(BaseModel):
    codi_postal_habitatge: t.Optional[str] = Field(default=None)
    demarcacio_de_lhabitatge: t.Optional[str] = Field(default="desconeguda")
    es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge: t.Optional[bool] = (
        Field(default=None)
    )
    ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada: t.Optional[bool] = Field(
        default=None
    )
    existeix_deute_en_el_pagament_del_lloguer: t.Optional[bool] = Field(default=None)
    existeix_deute_en_el_pagament_de_la_hipoteca: t.Optional[bool] = Field(default=None)
    ha_pagat_almenys_3_quotes_del_lloguer: t.Optional[bool] = Field(default=None)
    ha_perdut_lhabitatge_en_els_ultims_2_anys: t.Optional[bool] = Field(default=None)
    ha_rebut_una_notificacio_de_desnonament: t.Optional[bool] = Field(default=None)
    ha_pagat_12_mesos_daquesta_hipoteca: t.Optional[bool] = Field(default=None)
    import_del_lloguer: t.Optional[int] = Field(default=None)
    import_deute_en_el_pagament_del_lloguer: t.Optional[int] = Field(default=None)
    import_de_la_hipoteca: t.Optional[int] = Field(default=None)
    import_deute_en_el_pagament_hipoteca: t.Optional[int] = Field(default=None)
    relacio_de_parentiu_amb_el_propietari: t.Optional[bool] = Field(default=None)
    tinc_alguna_propietat_a_part_habitatge_habitual: t.Optional[bool] = Field(
        default=None
    )
    tinc_alguna_propietat_a_part_habitatge_habitual_i_disposo_dusdefruit: t.Optional[
        bool
    ] = Field(default=None)
    titular_contracte_lloguer_temps_empadronat: t.Optional[str] = Field(default=None)
    titular_habitatge_temps_empadronat: t.Optional[str] = Field(default=None)
    titular_hipoteca_temps_empadronat: t.Optional[str] = Field(default=None)
    titular_contracte_de_lloguer_id: t.Optional[str] = Field(default=None)
    titular_hipoteca_id: t.Optional[str] = Field(default=None)
    titular_habitatge_id: t.Optional[str] = Field(default=None)
    ates_pel_servei_de_mediacio_de_barcelona: t.Optional[bool] = Field(default=None)
    valor_de_patrimoni: t.Optional[str] = Field(default=None)
    min_valor_de_patrimoni: t.Optional[float] = Field(default=None)
    max_valor_de_patrimoni: t.Optional[float] = Field(default=None)
    relacio_habitatge: t.Optional[str] = Field(default=None)
    ingressos_bruts_persones_no_unitat_familiar: t.Optional[int] = Field(default=None)
    discapacitat_persones_no_unitat_familiar: t.Optional[bool] = Field(default=None)
    persones_no_unitat_familiar: t.Optional[bool] = Field(default=None)
    number_persones_no_unitat_familiar: t.Optional[int] = Field(default=None)
    know_ingressos_bruts_persones_no_unitat_familiar: t.Optional[bool] = Field(
        default=None
    )
    titular_contracte_de_llum: t.Optional[str] = Field(default=None)
    titular_contracte_daigua: t.Optional[str] = Field(default=None)
    titular_contracte_de_gas: t.Optional[str] = Field(default=None)
    is_pregnant: t.Optional[bool] = Field(default=False)

    validate_ints = validator("*", pre=True, allow_reuse=True)(ensure_valid_int)

    def __init__(self, **data):
        super().__init__(**data)
        self.__fields_set__.add("demarcacio_de_lhabitatge")
        self.__fields_set__.add("max_valor_de_patrimoni")
        self.__fields_set__.add("min_valor_de_patrimoni")
        # To understand this, take a look to the PersonaSchema root validator

    @root_validator
    def fill_deprecated_values(cls, values):
        if codi_postal := values.get("codi_postal_habitatge"):
            municipi = Municipi.objects.filter(postal_code=codi_postal).first()
            values["demarcacio_de_lhabitatge"] = (
                municipi and municipi.demarcation
            ) or "desconeguda"

        # Si venen els valors de patrimoni, els assignem. Si falta algun, els hem d'anar a cercar a la base de dades.
        if any(
            [
                values.get(key) is None
                for key in (
                    "min_valor_de_patrimoni",
                    "max_valor_de_patrimoni",
                )
            ]
        ):
            valor_patrimoni = values.get("valor_de_patrimoni")
            instance_valor_patrimoni = WealthValue.objects.filter(
                pk=valor_patrimoni
            ).first()
            values["max_valor_de_patrimoni"] = float(
                (
                    instance_valor_patrimoni
                    and instance_valor_patrimoni.max_numeric_value
                )
                or 0
            )
            values["min_valor_de_patrimoni"] = float(
                (
                    instance_valor_patrimoni
                    and instance_valor_patrimoni.min_numeric_value
                )
                or 0
            )
        return values


class InputFormSchema(BaseModel):
    persones: t.Dict[str, PersonaSchema] = Field(default_factory=dict)
    families: t.List[FamiliaSchema] = Field(default_factory=list)
    residencia: t.Optional[ResidenciaSchema] = Field(default=None)


class SimulationRequestSchema(BaseModel):
    parent_simulation_id: t.Optional[str] = Field(default=None)
    language: t.Optional[Language] = Field(default=None)
    form: InputFormSchema
    is_professional: t.Optional[bool] = Field(default=False)


class SimulationResponseSchema(BaseModel):
    simulation_id: str
    time: t.Optional[datetime] = None
    benefits: t.List[BenefitResult] = Field(default_factory=list)
    parent_simulation_id: t.Optional[str] = None
    form: InputFormType
    results_url: t.Optional[str]


OpenfiscaInputDataSchema = None
OpenfiscaResultSchema = None

"""
The next functions allow to import get_results_schema in any order when the app starts up, which works as a lazy import 
and allows to access them after they got a value. 
"""


def get_results_schema():
    return OpenfiscaResultSchema


def get_input_data_schema():
    return OpenfiscaInputDataSchema
