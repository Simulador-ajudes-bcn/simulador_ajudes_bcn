//@flow
import { Grid, Hidden, MenuItem } from "@material-ui/core";
import { List, Map } from "immutable";
import React, { Fragment } from "react";
import { Trans, withTranslation } from "react-i18next";
import { connect } from "react-redux";
import Sticky from "react-stickynode";
import { formValueSelector, reduxForm } from "redux-form";
import {
  AppForm,
  AppFormContainer,
  AppFormTitle,
} from "../components/AppForms";
import DescriptionText from "../components/Common/DescriptionText";
import FormSubTitle from "../components/FormComponents/FormSubTitle";
import { MoneyQuestion } from "../components/FormComponents/MoneyQuestion";
import MultipleAnswerQuestion from "../components/FormComponents/MultipleAnswerQuestion";
import { Question } from "../components/FormComponents/Question";
import { YesNoQuestion } from "../components/FormComponents/YesNoQuestion";
import { TimePeriodQuestion } from "../components/FormComponents/TimePeriodQuestion";
import type { Person, PersonID } from "../types";
import { required, seemsPostalCode } from "../shared/formValidators";
import {
  focusFirstQuestionWithName,
  namefirstFieldWithError,
} from "../shared/reduxFormTools";
import { currentFocussedFieldSelector, esFill } from "../shared/selectorUtils";
import { renderTextField } from "../components/FormComponents/MaterialUIFields";
import { addResidenceData } from "./ResidenceActions";
import type { ResidenceData } from "../types";
import { change } from "redux-form"; // {change, untouch}
import { onlyNumbers } from "../components/Common/NormalizeCommon";
import { useEffect, useState } from 'react';
import {getI18n} from 'react-i18next';
import {client_id} from '../shared/api/apiClient'
import {GET_API_URL} from "../config";

type Props = {
  addRent: Function,
  currentField: string,
  esLlogater: boolean,
  esPropietari: boolean,
  existeixDeutePagamentLloguer: boolean,
  existeixDeutePagamentHipoteca: boolean,
  existeixHipoteca: boolean,
  haEstatDesnonat: boolean,
  haRebutNotificacio: boolean,
  haSeleccionatAlgunaRelacioAmbLHabitatge: boolean,
  helpTopic: string,
  initialValues: ?ResidenceData,
  nombreDePersonesQueConviuen: number,
  noTeHabitatgeFix: boolean,
  personesQuePodenTenirContracte: Map<PersonID, Person>,
  personaQueFaSimulacio: Person,
  properContracteDeLloguer: boolean,
  state: any,
  t: Function,
  teAlgunaPropietat: boolean,
  teHabitatgeHabitual: boolean,
  titularContracteLloguer: Person,
  titularContracteHipoteca: Person,
  titularHabitatge: Person,
  titular_habitatge_id: String,
  show_persones_no_unitat_familiar: boolean,
  persones_no_unitat_familiar: boolean,
  know_ingressos_bruts_persones_no_unitat_familiar: boolean,
  relacio_habitatge: string,
  es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge: boolean,
  ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada: boolean,
  ingressos_bruts_persones_no_unitat_familiar: number,
  discapacitat_persones_no_unitat_familiar: boolean,
  codi_postal_per_defecte: string,
  persones: List
};

const ResidenceForm = (props: Props) => {
  const {
    esLlogater,
    esPropietari,
    existeixDeutePagamentHipoteca,
    existeixDeutePagamentLloguer,
    existeixHipoteca,
    haEstatDesnonat,
    haRebutNotificacio,
    haSeleccionatAlgunaRelacioAmbLHabitatge,
    helpTopic,
    nombreDePersonesQueConviuen,
    noTeHabitatgeFix,
    properContracteDeLloguer,
    t,
    teAlgunaPropietat,
    teHabitatgeHabitual,
    titularContracteLloguer,
    titularContracteHipoteca,
    titularHabitatge,
    show_persones_no_unitat_familiar,
    persones_no_unitat_familiar,
    know_ingressos_bruts_persones_no_unitat_familiar,
    lives_in_catalunya,
    codi_postal_per_defecte,
    persones
  } = props;

  function cleanFields(fields, defaultValue = "") {
    fields.forEach((field) => {
      props.dispatch(change(formName, field, defaultValue));
      // props.dispatch(untouch(formName, field));
    });
    return <Fragment></Fragment>;
  }

  const formName = "ResidenceForm";
  const buildTranslationContext = (items: Array<string>) => ({
    context: items.join("_"),
  });
  const sexDecider = (person: Person) =>
    person.sexe === "dona" ? "feminine" : "masculine";
  const numberOfPersonsDecider = (numberOfPersons: number) =>
    numberOfPersons === 1 ? "one" : "multiple";
  const sexTranslationContext = (person: Person) =>
    buildTranslationContext([sexDecider(person)]);
  const numberOfPersonsTranslationContext = (numberOfPersons: number) =>
    buildTranslationContext([numberOfPersonsDecider(numberOfPersons)]);
  const i18nKey = (keyname: string, context: Object) =>
    [keyname, context.context].join("_");
  const i18nKeyObject = (keyname: string, context: Object) => ({
    i18nKey: i18nKey(keyname, context),
  });
  const codiPostalHabitatgeReadOnly = (lives_in_catalunya) ? {
    // readOnly: lives_in_catalunya
    // value: (lives_in_catalunya) ? props.personaQueFaSimulacio.codi_postal_empadronament : ""
  } : {};

  const [wealthValues, setWealthValues] = useState([]);
  let currentConfigLanguage = getI18n().language.substring(0, 2);
  let lang = (["ca", "en", "es"].includes(currentConfigLanguage)) ? currentConfigLanguage : "ca";
  const numPeople = persones.count();

  useEffect(() => {
    const url = `${GET_API_URL}/frontend/wealth/${lang}/${numPeople}`
    fetch(url,  {"headers": {"x-ibm-client-id": client_id}})
          .then((response) => response.json())
          .then((data) => {
            setWealthValues(data.values)
           })
  }, [setWealthValues]);
  
  return (
    <AppFormContainer>
      <AppFormTitle iconName="domicili">
        <Trans i18nKey="informacio_patrimoni_i_domicili_habitual">
          Afegeixi informació del seu patrimoni i domicili habitual
        </Trans>
      </AppFormTitle>
      <AppForm>
        <form name={formName}>
          <Grid
            container
            direction="row"
            justify="space-around"
            alignItems="stretch"
            spacing={2}
          >
            <Grid item xs={11} md={6}>
              <Grid
                container
                direction="column"
                alignItems="stretch"
                spacing={2}
              >
                <FormSubTitle>
                  <Trans i18nKey="informacio_patrimonial">
                    Informació patrimonial
                  </Trans>
                </FormSubTitle>

                <MultipleAnswerQuestion
                  formname={formName}
                  name="valor_de_patrimoni"
                  label="valor_de_patrimoni"
                  validate={[required]}
                >
                  {wealthValues.map((wealthValue) => 
                    <MenuItem value={wealthValue.id}>
                      { wealthValue.label }
                    </MenuItem>
                  )}
                </MultipleAnswerQuestion>
              </Grid>
              <Grid
                container
                direction="column"
                alignItems="stretch"
                spacing={2}
              >
                <FormSubTitle>
                  <Trans i18nKey="informacio_domicili_habitual">
                    Informació del domicili habitual
                  </Trans>
                </FormSubTitle>

                <MultipleAnswerQuestion
                  formname={formName}
                  name="relacio_habitatge"
                  validate={[required]}
                  label="situacio_respecte_habitatge"
                >
                  <MenuItem value="propietari">
                    <Trans i18nKey="habitatge_en_propietat">
                      Visc en un habitatge de propietat sense hipoteca
                    </Trans>
                  </MenuItem>
                  <MenuItem value="propietari_hipoteca">
                    <Trans i18nKey="propietari_hipoteca">
                      Visc en un habitatge de propietat amb hipoteca
                    </Trans>
                  </MenuItem>
                  <MenuItem value="llogater">
                    <Trans i18nKey="visc_de_lloguer">Visc de lloguer</Trans>
                  </MenuItem>
                  <MenuItem value="lloguer_habitacio">
                    <Trans i18nKey="lloguer_habitacio">
                      Visc de lloguer en una habitació
                    </Trans>
                  </MenuItem>
                  <MenuItem value="cessio">
                    <Trans i18nKey="habitatge_en_cessio_dus">
                      Visc en un habitatge en cessió d'ús
                    </Trans>
                  </MenuItem>
                  <MenuItem value="cessio_habitacio">
                    <Trans i18nKey="cessio_habitacio">
                      Visc en una habitació en cessió d'ús
                    </Trans>
                  </MenuItem>
                  <MenuItem value="no_en_te">
                    <Trans i18nKey="no_te_habitatge_fix">
                      No tinc un habitatge fix
                    </Trans>
                  </MenuItem>
                  <MenuItem value="altres">
                    <Trans i18nKey="altres">Altres</Trans>
                  </MenuItem>
                </MultipleAnswerQuestion>

                {esLlogater !== undefined &&
                  ((esLlogater && (
                    <YesNoQuestion
                      formname={formName}
                      name="existeix_deute_en_el_pagament_del_lloguer"
                      validate={[required]}
                      label="existeix_deute_en_el_pagament_del_lloguer"
                    />
                  )) ||
                    cleanFields(["existeix_deute_en_el_pagament_del_lloguer"]))}

                {existeixDeutePagamentLloguer !== undefined &&
                  ((esLlogater && existeixDeutePagamentLloguer && (
                    <YesNoQuestion
                      formname={formName}
                      name="ha_rebut_una_notificacio_de_desnonament"
                      validate={[required]}
                      label="ha_rebut_una_notificacio_de_desnonament"
                    />
                  )) ||
                    cleanFields(["ha_rebut_una_notificacio_de_desnonament"]))}

                {existeixDeutePagamentLloguer !== undefined &&
                  ((esLlogater && existeixDeutePagamentLloguer && (
                    <MoneyQuestion
                      formname={formName}
                      name="import_deute_en_el_pagament_del_lloguer"
                      validate={[required]}
                    >
                      {haRebutNotificacio && (
                        <Trans i18nKey="import_deute_en_el_pagament_del_lloguer">
                          Indiqui l'import del deute en el pagament del lloguer:
                        </Trans>
                      )}
                      {!haRebutNotificacio && (
                        <Trans i18nKey="import_deute_en_el_pagament_del_lloguer_12_mesos">
                          Indiqui l'import del deute acumulat en el pagament del
                          lloguer en els darrers 12 mesos:
                        </Trans>
                      )}
                    </MoneyQuestion>
                  )) ||
                    cleanFields(["import_deute_en_el_pagament_del_lloguer"]))}

                {esLlogater && existeixDeutePagamentLloguer && (
                  <YesNoQuestion
                    formname={formName}
                    name="ates_pel_servei_de_mediacio_de_barcelona"
                    validate={[required]}
                    label="ates_pel_servei_de_mediacio_de_barcelona"
                  />
                )}

                {existeixHipoteca !== undefined &&
                  ((existeixHipoteca && (
                    <YesNoQuestion
                      formname={formName}
                      name="existeix_deute_en_el_pagament_de_la_hipoteca"
                      validate={[required]}
                      label="existeix_deute_en_el_pagament_de_la_hipoteca"
                    />
                  )) ||
                    cleanFields([
                      "existeix_deute_en_el_pagament_de_la_hipoteca",
                    ]))}

                {existeixHipoteca !== undefined &&
                  existeixDeutePagamentHipoteca !== undefined &&
                  ((existeixHipoteca && existeixDeutePagamentHipoteca && (
                    <MoneyQuestion
                      formname={formName}
                      name="import_deute_en_el_pagament_hipoteca"
                      validate={[required]}
                      label="import_deute_en_el_pagament_hipoteca"
                    />
                  )) ||
                    cleanFields(["import_deute_en_el_pagament_hipoteca"]))}

                {(haSeleccionatAlgunaRelacioAmbLHabitatge && !esPropietari && (
                  <YesNoQuestion
                    formname={formName}
                    name="ha_perdut_lhabitatge_en_els_ultims_2_anys"
                    validate={[required]}
                    label="ha_perdut_lhabitatge_en_els_ultims_2_anys"
                  />
                )) ||
                  cleanFields(["ha_perdut_lhabitatge_en_els_ultims_2_anys"])}

                {noTeHabitatgeFix && haEstatDesnonat && (
                  <YesNoQuestion
                    formname={formName}
                    name="proper_contracte_de_lloguer"
                    validate={[required]}
                    label="proper_contracte_de_lloguer"
                  />
                )}

                {(teHabitatgeHabitual !== undefined ||
                  properContracteDeLloguer !== undefined) &&
                  (((teHabitatgeHabitual || properContracteDeLloguer) && (
                    <Question
                      formname={formName}
                      name="codi_postal_habitatge"
                      component={renderTextField}
                      placeholder="08000"
                      normalize={onlyNumbers}
                      validate={[seemsPostalCode, required]}
                      label="codi_postal_habitatge"
                      InputProps={codiPostalHabitatgeReadOnly}
                    />
                  )) ||
                    cleanFields(["codi_postal_habitatge"], codi_postal_per_defecte))}

                {(esLlogater !== undefined ||
                  properContracteDeLloguer !== undefined) &&
                  (((esLlogater || properContracteDeLloguer) && (
                    <MoneyQuestion
                      formname={formName}
                      name="import_del_lloguer"
                      validate={[required]}
                      label="import_del_lloguer"
                    />
                  )) ||
                    cleanFields(["import_del_lloguer"]))}

                {(existeixHipoteca && (
                  <MoneyQuestion
                    formname={formName}
                    name="import_de_la_hipoteca"
                    validate={[required]}
                    label="import_de_la_hipoteca"
                  />
                )) ||
                  cleanFields(["import_de_la_hipoteca"])}

                {(esLlogater !== undefined ||
                  properContracteDeLloguer !== undefined) &&
                  (((esLlogater || properContracteDeLloguer) && (
                    <MultipleAnswerQuestion
                      formname={formName}
                      name="titular_contracte_de_lloguer_id"
                      validate={[required]}
                      label="titular_contracte_de_lloguer"
                    >
                      {props.personesQuePodenTenirContracte
                        .valueSeq()
                        .map((persona) => (
                          <MenuItem key={persona.id} value={persona.id}>
                            {persona.nom} ({persona.edat}{" "}
                            <Trans i18nKey="anys">anys</Trans>)
                          </MenuItem>
                        ))}
                      <MenuItem key="no-conviu" value="no-conviu">
                        <Trans i18nKey="no_conviu">
                          Una persona que no viu a l'habitatge
                        </Trans>
                      </MenuItem>
                    </MultipleAnswerQuestion>
                  )) ||
                    cleanFields(["titular_contracte_de_lloguer_id"]))}

                {(esPropietari && !existeixHipoteca && (
                  <MultipleAnswerQuestion
                    formname={formName}
                    name="titular_habitatge_id"
                    validate={[required]}
                    label="titular_habitatge"
                  >
                    {props.personesQuePodenTenirContracte
                      .valueSeq()
                      .map((persona) => (
                        <MenuItem key={persona.id} value={persona.id}>
                          {persona.nom}
                        </MenuItem>
                      ))}
                    <MenuItem key="no-conviu" value="no-conviu">
                      <Trans i18nKey="no_conviu">
                        Una persona que no viu a l'habitatge
                      </Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>
                )) ||
                  cleanFields(["titular_habitatge_id"])}

                {titularHabitatge !== undefined &&
                  esPropietari !== undefined &&
                  titularHabitatge !== undefined &&
                  ((esPropietari &&
                    !existeixHipoteca &&
                    titularHabitatge !== "no-conviu" && (
                      <MultipleAnswerQuestion
                        formname={formName}
                        name="titular_habitatge_temps_empadronat"
                        validate={[required]}
                        label={t(
                          i18nKey(
                            "titular_habitatge_temps_empadronat",
                            sexTranslationContext(titularHabitatge),
                          ),
                          { titularHabitatge },
                        )}
                      >
                        <MenuItem value="no_empadronat">
                          <Trans
                            {...i18nKeyObject(
                              "no_empadronat",
                              sexTranslationContext(titularHabitatge),
                            )}
                          >
                            No està empadronat/ada
                          </Trans>
                        </MenuItem>
                        <MenuItem value="menys_nou_mesos">
                          <Trans i18nKey="menys_nou_mesos">
                            Menys de 9 mesos
                          </Trans>
                        </MenuItem>
                        <MenuItem value="nou_mesos_o_mes">
                          <Trans i18nKey="nou_mesos_o_mes">9 mesos o més</Trans>
                        </MenuItem>
                      </MultipleAnswerQuestion>
                    )) ||
                    cleanFields(["titular_habitatge_temps_empadronat"]))}

                {(existeixHipoteca && (
                  <MultipleAnswerQuestion
                    formname={formName}
                    name="titular_hipoteca_id"
                    validate={[required]}
                    label="titular_hipoteca"
                  >
                    {props.personesQuePodenTenirContracte
                      .valueSeq()
                      .map((persona) => (
                        <MenuItem key={persona.id} value={persona.id}>
                          {persona.nom}
                        </MenuItem>
                      ))}
                    <MenuItem key="no-conviu" value="no-conviu">
                      <Trans i18nKey="no_conviu">
                        Una persona que no viu a l'habitatge
                      </Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>
                )) ||
                  cleanFields(["titular_hipoteca_id"])}

                {esLlogater !== undefined &&
                  titularContracteLloguer !== undefined &&
                  ((esLlogater && titularContracteLloguer !== "no-conviu" && (
                    <MultipleAnswerQuestion
                      formname={formName}
                      name="titular_contracte_lloguer_temps_empadronat"
                      validate={[required]}
                      label={t(
                        i18nKey(
                          "titular_contracte_lloguer_temps_empadronat",
                          sexTranslationContext(titularContracteLloguer),
                        ),
                        { titularContracteLloguer },
                      )}
                    >
                      <MenuItem value="no_empadronat">
                        <Trans
                          {...i18nKeyObject(
                            "no_empadronat",
                            sexTranslationContext(titularContracteLloguer),
                          )}
                        >
                          No està empadronat/ada
                        </Trans>
                      </MenuItem>
                      <MenuItem value="menys_nou_mesos">
                        <Trans i18nKey="menys_nou_mesos">
                          Menys de 9 mesos
                        </Trans>
                      </MenuItem>
                      <MenuItem value="nou_mesos_o_mes">
                        <Trans i18nKey="nou_mesos_o_mes">9 mesos o més</Trans>
                      </MenuItem>
                    </MultipleAnswerQuestion>
                  )) ||
                    cleanFields([
                      "titular_contracte_lloguer_temps_empadronat",
                    ]))}

                {existeixHipoteca !== undefined &&
                  titularContracteHipoteca !== undefined &&
                  ((existeixHipoteca &&
                    titularContracteHipoteca !== "no-conviu" && (
                      <MultipleAnswerQuestion
                        formname={formName}
                        name="titular_hipoteca_temps_empadronat"
                        label={t(
                          i18nKey(
                            "titular_hipoteca_temps_empadronat",
                            sexTranslationContext(titularContracteHipoteca),
                          ),
                          { titularContracteHipoteca },
                        )}
                        validate={[required]}
                      >
                        <MenuItem value="no_empadronat">
                          <Trans
                            {...i18nKeyObject(
                              "no_empadronat",
                              sexTranslationContext(titularContracteHipoteca),
                            )}
                          >
                            No està empadronat/ada
                          </Trans>
                        </MenuItem>
                        <MenuItem value="menys_nou_mesos">
                          <Trans i18nKey="menys_nou_mesos">
                            Menys de 9 mesos
                          </Trans>
                        </MenuItem>
                        <MenuItem value="nou_mesos_o_mes">
                          <Trans i18nKey="nou_mesos_o_mes">9 mesos o més</Trans>
                        </MenuItem>
                      </MultipleAnswerQuestion>
                    )) ||
                    cleanFields(["titular_hipoteca_temps_empadronat"]))}

                {(esLlogater && (
                  <YesNoQuestion
                    formname={formName}
                    name="ha_pagat_almenys_3_quotes_del_lloguer"
                    validate={[required]}
                    label="ha_pagat_almenys_3_quotes_del_lloguer"
                  />
                )) ||
                  cleanFields(["ha_pagat_almenys_3_quotes_del_lloguer"])}

                {esLlogater && existeixDeutePagamentLloguer && (
                  <YesNoQuestion
                    formname={formName}
                    name="relacio_de_parentiu_amb_el_propietari"
                    validate={[required]}
                  >
                    <Trans
                      {...i18nKeyObject(
                        "relacio_de_parentiu_amb_el_propietari",
                        numberOfPersonsTranslationContext(
                          nombreDePersonesQueConviuen,
                        ),
                      )}
                    >
                      Té relació de parentiu amb el propietari de l'habitatge
                    </Trans>
                  </YesNoQuestion>
                )}

                {existeixDeutePagamentHipoteca !== undefined &&
                  ((existeixDeutePagamentHipoteca && (
                    <YesNoQuestion
                      formname={formName}
                      name="ha_pagat_12_mesos_daquesta_hipoteca"
                      validate={[required]}
                      label="ha_pagat_12_mesos_daquesta_hipoteca"
                    />
                  )) ||
                    cleanFields(["ha_pagat_12_mesos_daquesta_hipoteca"]))}

                {(teHabitatgeHabitual || properContracteDeLloguer) && (
                  <YesNoQuestion
                    formname={formName}
                    name="tinc_alguna_propietat_a_part_habitatge_habitual"
                    validate={[required]}
                  >
                    <Trans
                      {...i18nKeyObject(
                        "tinc_alguna_propietat_a_part_habitatge_habitual",
                        numberOfPersonsTranslationContext(
                          nombreDePersonesQueConviuen,
                        ),
                      )}
                    >
                      Té alguna propietat a part de l'habitatge habitual?
                    </Trans>
                  </YesNoQuestion>
                )}

                {teAlgunaPropietat && (
                  <YesNoQuestion
                    formname={formName}
                    name="tinc_alguna_propietat_a_part_habitatge_habitual_i_disposo_dusdefruit"
                    validate={[required]}
                  >
                    <Trans
                      {...i18nKeyObject(
                        "tinc_alguna_propietat_a_part_habitatge_habitual_i_disposo_dusdefruit",
                        numberOfPersonsTranslationContext(
                          nombreDePersonesQueConviuen,
                        ),
                      )}
                    >
                      Disposeu de l’usdefruit d’aquesta propietat?
                    </Trans>
                  </YesNoQuestion>
                )}

                {((esLlogater && existeixDeutePagamentLloguer) ||
                  properContracteDeLloguer) && (
                  <YesNoQuestion
                    formname={formName}
                    name="es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge"
                    validate={[required]}
                    label="es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge"
                  />
                )}

                {esLlogater && existeixDeutePagamentLloguer && (
                  <YesNoQuestion
                    formname={formName}
                    name="ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada"
                    validate={[required]}
                  >
                    <Trans
                      {...i18nKeyObject(
                        "ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada",
                        numberOfPersonsTranslationContext(
                          nombreDePersonesQueConviuen,
                        ),
                      )}
                    >
                      Ha rebut mai una oferta per accedir a un habitatge de parc
                      públic de lloguer i no l’ha acceptat?
                    </Trans>
                  </YesNoQuestion>
                )}

                {show_persones_no_unitat_familiar && (
                  <YesNoQuestion
                    formname={formName}
                    name="persones_no_unitat_familiar"
                    validate={[required]}
                    label="persones_no_unitat_familiar"
                  />
                )}

                {persones_no_unitat_familiar && (
                  <TimePeriodQuestion
                    formname={formName}
                    name="number_persones_no_unitat_familiar"
                    label="number_persones_no_unitat_familiar"
                  />
                )}

                {persones_no_unitat_familiar && (
                  <YesNoQuestion
                    formname={formName}
                    name="know_ingressos_bruts_persones_no_unitat_familiar"
                    validate={[required]}
                    label="know_ingressos_bruts_persones_no_unitat_familiar"
                  />
                )}

                {know_ingressos_bruts_persones_no_unitat_familiar && (
                  <MoneyQuestion
                    formname={formName}
                    name="ingressos_bruts_persones_no_unitat_familiar"
                    validate={[required]}
                    label="ingressos_bruts_persones_no_unitat_familiar"
                  />
                )}

                {persones_no_unitat_familiar && (
                  <YesNoQuestion
                    formname={formName}
                    name="discapacitat_persones_no_unitat_familiar"
                    validate={[required]}
                    label="discapacitat_persones_no_unitat_familiar"
                  />
                )}
              </Grid>
              {(esLlogater || esPropietari) && (
                <Grid
                  container
                  direction="column"
                  alignItems="stretch"
                  spacing={2}
                >
                  <FormSubTitle>
                    <Trans i18nKey="informacio_suministraments">
                      Informació dels suministraments
                    </Trans>
                  </FormSubTitle>

                  <MultipleAnswerQuestion
                    formname={formName}
                    name="titular_contracte_de_llum"
                    validate={[required]}
                    label="titular_contracte_de_llum"
                  >
                    {props.personesQuePodenTenirContracte
                      .valueSeq()
                      .map((persona) => (
                        <MenuItem key={persona.id} value={persona.id}>
                          {persona.nom} ({persona.edat}{" "}
                          <Trans i18nKey="anys">anys</Trans>)
                        </MenuItem>
                      ))}
                    <MenuItem key="no-conviu" value="no-conviu">
                      <Trans i18nKey="no_conviu">
                        Una persona que no viu a l'habitatge
                      </Trans>
                    </MenuItem>
                    <MenuItem key="no-llum" value="no-llum">
                      <Trans i18nKey="no_llum">No tinc llum</Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>

                  <MultipleAnswerQuestion
                    formname={formName}
                    name="titular_contracte_daigua"
                    validate={[required]}
                    label="titular_contracte_daigua"
                  >
                    {props.personesQuePodenTenirContracte
                      .valueSeq()
                      .map((persona) => (
                        <MenuItem key={persona.id} value={persona.id}>
                          {persona.nom} ({persona.edat}{" "}
                          <Trans i18nKey="anys">anys</Trans>)
                        </MenuItem>
                      ))}
                    <MenuItem key="no-conviu" value="no-conviu">
                      <Trans i18nKey="no_conviu">
                        Una persona que no viu a l'habitatge
                      </Trans>
                    </MenuItem>
                    <MenuItem key="no-aigua" value="no-aigua">
                      <Trans i18nKey="no_aigua">No tinc aigua</Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>

                  <MultipleAnswerQuestion
                    formname={formName}
                    name="titular_contracte_de_gas"
                    validate={[required]}
                    label="titular_contracte_de_gas"
                  >
                    {props.personesQuePodenTenirContracte
                      .valueSeq()
                      .map((persona) => (
                        <MenuItem key={persona.id} value={persona.id}>
                          {persona.nom} ({persona.edat}{" "}
                          <Trans i18nKey="anys">anys</Trans>)
                        </MenuItem>
                      ))}
                    <MenuItem key="no-conviu" value="no-conviu">
                      <Trans i18nKey="no_conviu">
                        Una persona que no viu a l'habitatge
                      </Trans>
                    </MenuItem>
                    <MenuItem key="no-gas" value="no-gas">
                      <Trans i18nKey="no_gas">No tinc aigua</Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>
                </Grid>
              )}
            </Grid>
            <Grid item xs={5}>
              <Sticky enabled top={10} bottomBoundary="#stop">
                <Hidden smDown>
                  <DescriptionText currentField={helpTopic} />
                </Hidden>
              </Sticky>
            </Grid>
          </Grid>
        </form>
      </AppForm>
    </AppFormContainer>
  );
};

const selector = formValueSelector("ResidenceForm");

function mapStateToProps(state) {
  const relacio_habitatge =
    selector(state, "relacio_habitatge") || state.residence.relacio_habitatge;

  const esLlogater =
    relacio_habitatge === "cessio" ||
    relacio_habitatge === "llogater" ||
    relacio_habitatge === "cessio_habitacio" ||
    relacio_habitatge === "lloguer_habitacio";
  const esPropietari =
    relacio_habitatge === "propietari" ||
    relacio_habitatge === "propietari_hipoteca";
  const existeixHipoteca = relacio_habitatge === "propietari_hipoteca";
  const esCessio = relacio_habitatge === "cessio";
  const haRebutNotificacio = selector(
    state,
    "ha_rebut_una_notificacio_de_desnonament",
  );
  const haSeleccionatAlgunaRelacioAmbLHabitatge = relacio_habitatge != null;
  const noTeHabitatgeFix = relacio_habitatge === "no_en_te";
  const properContracteDeLloguer = selector(
    state,
    "proper_contracte_de_lloguer",
  );
  const titularContracteLloguer = state.persons.get(
    selector(state, "titular_contracte_de_lloguer_id"),
  );
  const titularContracteHipoteca = state.persons.get(
    selector(state, "titular_hipoteca_id"),
  );
  const titularHabitatge = state.persons.get(
    selector(state, "titular_habitatge_id"),
  );
  const helpTopic = state.helpSystem.currentHelpTopic;
  const show_persones_no_unitat_familiar =
    relacio_habitatge === "cessio_habitacio" ||
    relacio_habitatge === "lloguer_habitacio" ||
    relacio_habitatge === "llogater" ||
    relacio_habitatge === "propietari_hipoteca" ||
    relacio_habitatge === "cessio";

  const persona_que_fa_simulacio = state.persons.toArray().find(p => p["is_the_person_in_front_of_the_computer"])
  const lives_in_catalunya = ["barcelona", "altres"].includes(persona_que_fa_simulacio.municipi_empadronament)
  //const codiPostalDefecte = (livesInCat) ? props.personaQueFaSimulacio.codi_postal_empadronament : "";

  let codi_postal_set = state.residence.codi_postal_habitatge || false;
  if (!codi_postal_set && lives_in_catalunya) {
    state.residence = {...state.residence, codi_postal_habitatge: persona_que_fa_simulacio.codi_postal_empadronament}
  }

  return {
    currentField: currentFocussedFieldSelector("ResidenceForm")(state),
    esLlogater: esLlogater,
    esPropietari: esPropietari,
    existeixDeutePagamentLloguer: selector(
      state,
      "existeix_deute_en_el_pagament_del_lloguer",
    ),
    existeixDeutePagamentHipoteca: selector(
      state,
      "existeix_deute_en_el_pagament_de_la_hipoteca",
    ),
    existeixHipoteca: existeixHipoteca,
    haEstatDesnonat: selector(
      state,
      "ha_perdut_lhabitatge_en_els_ultims_2_anys",
    ),
    haRebutNotificacio: haRebutNotificacio,
    haSeleccionatAlgunaRelacioAmbLHabitatge:
      haSeleccionatAlgunaRelacioAmbLHabitatge,
    es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge: selector(
      state,
      "es_ocupant_dun_habitatge_gestionat_per_lagencia_de_lhabitatge",
    ),
    ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada: selector(
      state,
      "ha_rebut_oferta_per_accedir_a_habitatge_i_lha_rebutjada",
    ),
    helpTopic,
    initialValues: state.residence,
    nombreDePersonesQueConviuen: state.persons.count(),
    noTeHabitatgeFix: noTeHabitatgeFix,
    personesQuePodenTenirContracte: state.persons.filter(
      (persona) => !esFill(persona),
    ),
    personaQueFaSimulacio: state.persons.find(p => p.is_the_person_in_front_of_the_computer),
    properContracteDeLloguer: properContracteDeLloguer,
    teAlgunaPropietat: selector(
      state,
      "tinc_alguna_propietat_a_part_habitatge_habitual",
    ),
    teHabitatgeHabitual: esLlogater || esPropietari || esCessio,
    titularContracteLloguer: titularContracteLloguer,
    titularContracteHipoteca: titularContracteHipoteca,
    titularHabitatge: titularHabitatge,
    show_persones_no_unitat_familiar: show_persones_no_unitat_familiar,
    persones_no_unitat_familiar: selector(state, "persones_no_unitat_familiar"),
    know_ingressos_bruts_persones_no_unitat_familiar: selector(
      state,
      "know_ingressos_bruts_persones_no_unitat_familiar",
    ),
    relacio_habitatge: relacio_habitatge,
    ingressos_bruts_persones_no_unitat_familiar: selector(
      state,
      "ingressos_bruts_persones_no_unitat_familiar",
    ),
    discapacitat_persones_no_unitat_familiar: selector(
      state,
      "discapacitat_persones_no_unitat_familiar",
    ),
    titular_habitatge_id: selector(state, "titular_habitatge_id"),
    lives_in_catalunya: lives_in_catalunya,
    codi_postal_per_defecte: persona_que_fa_simulacio.codi_postal_empadronament,
    persones: state.persons
  };
}

export default withTranslation("translations")(
  connect(mapStateToProps)(
    reduxForm({
      //      form: "ResidenceForm",
      onChange: (values, dispatch) => {
        dispatch(addResidenceData(values));
      },
      onSubmitFail: (error) => {
        focusFirstQuestionWithName(namefirstFieldWithError(error));
      },
    })(ResidenceForm),
  ),
);

// export component form (not connected to the store) for printing
export const PrintResidenceForm = withTranslation("translations")(
  reduxForm()(ResidenceForm),
);
