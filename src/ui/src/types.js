// @flow

import { Map } from "immutable";

export type PersonID = string;
export type PersonRole =
  | "pares"
  | "fill"
  | "altres_adults"
  | "altres_adults_familiars";
export const rolesThatShowExtraInfo = [
  "parella",
  "fill",
  "fillastre",
  "net",
  "infant_acollit",
  "pare",
  "avi",
  "sogre",
  "germa",
  "cunyat",
  "gendre",
];
export type Person = {
  id: PersonID,
  nom: string,
  sexe: "home" | "dona",
  relacio_parentiu:
    | "parella"
    | "fill"
    | "fillastre"
    | "net"
    | "infant_acollit"
    | "pare"
    | "avi"
    | "sogre"
    | "germa"
    | "cunyat"
    | "gendre"
    | "altres"
    | "cap",
  tipus_document_identitat: string,
  porta_dos_anys_o_mes_empadronat_a_catalunya: boolean,
  membre_de_familia_reagrupada: boolean,
  es_una_persona_divorciada: boolean,
  municipi_empadronament: string,
  anys_empadronat_a_barcelona: number,
  anys_empadronat_a_catalunya: number,
  codi_postal_empadronament: string,
  situacio_laboral: string,
  beneficiari_de_prestacio_residencial: boolean,
  cobra_algun_tipus_de_pensio_no_contributiva: boolean,
  edat: ?number,
  en_els_ultims_12_mesos_ha_fet_baixa_voluntaria_de_la_feina: boolean,
  es_escolaritzat_entre_P3_i_4rt_ESO: boolean,
  es_orfe_dels_dos_progenitors: boolean,
  gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio: boolean,
  percep_prestacio_menys_de_salari_minim: boolean,
  grau_discapacitat: number,
  grau_dependencia: number,
  ha_treballat_a_l_estranger_6_mesos: boolean,
  ha_treballat_a_l_estranger_6_mesos_i_ha_retornat_en_els_ultims_12_mesos: boolean,
  ingressos_bruts: number,
  ingressos_per_pnc: number,
  ingressos_bruts_ultims_dos_mesos: number,
  inscrit_com_a_demandant_docupacio: boolean,
  inscrit_com_a_demandant_docupacio_mes_de_12_mesos: boolean,
  is_the_person_in_front_of_the_computer: boolean,
  percep_prestacions_incompatibles_amb_la_feina: boolean,
  percep_ajut_serveis_socials_municipals: boolean,
  te_algun_grau_de_discapacitat_reconegut: boolean,
  te_algun_grau_de_dependencia_reconegut: boolean,
  victima_violencia_de_genere: boolean,
  victima_violencia_domestica: boolean,
  prove_de_centre_tutelat: boolean,
  vida_independent: boolean,
  alta_ss_12_mesos: boolean,
  is_the_person_in_front_of_the_computer: boolean,
  estudis_propers: string,
  estudis_necessitat_especifica: string,
  estudis_actuals: string,
};

export class HowManyPersonsLiveTogetherType {
  how_many_persons_live_together: number;
}

export type PersonsState = Map<PersonID, Person>;

export type CustodiaData = {
  primer: string,
  segon: string,
};

export type FamilyData = {
  custodies: Map<PersonID, Object>,
  te_carnet_monoparental: boolean,
  embarac: boolean
};

export type ResidenceData = {
  codi_postal_habitatge: string,
  demarcacio_de_lhabitatge: string,
  es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge: boolean,
  ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada: boolean,
  existeix_deute_en_el_pagament_del_lloguer: boolean,
  existeix_deute_en_el_pagament_de_la_hipoteca: boolean,
  ha_pagat_almenys_3_quotes_del_lloguer: boolean,
  ha_perdut_lhabitatge_en_els_ultims_2_anys: boolean,
  ha_rebut_una_notificacio_de_desnonament: boolean,
  ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada: boolean,
  ha_pagat_12_mesos_daquesta_hipoteca: boolean,
  import_del_lloguer: number,
  import_deute_en_el_pagament_del_lloguer: number,
  import_de_la_hipoteca: number,
  import_deute_en_el_pagament_hipoteca: number,
  relacio_de_parentiu_amb_el_propietari: boolean,
  tinc_alguna_propietat_a_part_habitatge_habitual: boolean,
  tinc_alguna_propietat_a_part_habitatge_habitual_i_disposo_dusdefruit: boolean,
  titular_contracte_lloguer_temps_empadronat: string,
  titular_hipoteca_temps_empadronat: string,
  titular_contracte_de_lloguer_id: string,
  titular_hipoteca_id: string,
  titular_hipoteca_temps_empadronat: string,
  zona_de_lhabitatge: string,
  ates_pel_servei_de_mediacio_de_barcelona: boolean,
  valor_de_patrimoni: string,
  relacio_habitatge: string,
  ingressos_bruts_persones_no_unitat_familiar: number,
  discapacitat_persones_no_unitat_familiar: boolean,
  persones_no_unitat_familiar: boolean,
  number_persones_no_unitat_familiar: int,
  know_ingressos_bruts_persones_no_unitat_familiar: boolean,
};
