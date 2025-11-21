import React from "react";
import { Trans } from "react-i18next";

export const anysEmpadronatInferiorAEdat = (value, allValues) =>
  value && value > parseInt(allValues.edat, 10) ? (
    <Trans i18nKey="anys_empadronament_inferiors_a_edat">
      Els anys d'empadronament han de ser iguals o inferiors a l'edat
    </Trans>
  ) : undefined;
export const required = (value) =>
  typeof value !== "undefined" && value !== "" ? undefined : (
    <Trans i18nKey="requerit">Aquest camp és requerit</Trans>
  );
export const email = (value) =>
  value && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(value) ? (
    <Trans i18nKey="correu_electronic_invalid">Correu electrònic invàlid</Trans>
  ) : undefined;
export const empadronamentABarcelonaInferiorAEmpadronamentACatalunya = (
  value,
  allValues,
) => {
  return value && allValues.anys_empadronat_a_catalunya < value ? (
    <Trans i18nKey="temps_empadronament_bcn_superior_a_cat">
      El temps d'empadronament a Barcelona no pot ésser superior a
      l'empadronament a Catalunya
    </Trans>
  ) : undefined;
};
export const menorDe120 = (value) =>
  value && value >= 120 ? (
    <Trans i18nKey="no_es_contemplen_edats_superiors_a_120">
      No es contemplen edats superiors als 120 anys
    </Trans>
  ) : undefined;

export const seemsPostalCode = (value) =>
  value && (isNaN(Number(value)) || value.length !== 5) ? (
    <Trans>Els codis postals han de tenir un màxim de 5 xifres</Trans>
  ) : undefined;

export const isFromBarcelona = (value) => [
  "08001", "08002", "08003", "08004", "08005", "08006", "08007", "08008", "08009", "08010", "08011", "08012", "08013", "08014", "08015", "08016", "08017", "08018", "08019", "08020", "08021", "08022", "08023", "08024", "08025", "08026", "08027", "08028", "08029", "08030", "08031", "08032", "08033", "08034", "08035", "08036", "08037", "08038", "08039", "08040", "08041", "08042", "08070", "08071", "08075", "08080"
].includes(value) ? undefined : <Trans>codi_postal_no_barcelona</Trans>
