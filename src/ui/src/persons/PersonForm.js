//@flow
import { Button, Grid, Hidden, MenuItem, Typography } from "@material-ui/core";
import Icon from "@material-ui/core/Icon/Icon";
import React, { Fragment } from "react";
import { Trans, withTranslation } from "react-i18next";
import { connect } from "react-redux";
import Sticky from "react-stickynode";
import { Field, formValueSelector, reduxForm } from "redux-form";
import { renderTextField } from "../components/FormComponents/MaterialUIFields";
import {
  AppForm,
  AppFormContainer,
  AppFormTitle,
} from "../components/AppForms";
import DescriptionText from "../components/Common/DescriptionText";
import FormSubTitle from "../components/FormComponents/FormSubTitle";
import { MoneyQuestion } from "../components/FormComponents/MoneyQuestion";
import MultipleAnswerQuestion from "../components/FormComponents/MultipleAnswerQuestion";
import { PercentageQuestion } from "../components/FormComponents/PercentageQuestion";
import { Question } from "../components/FormComponents/Question";
import { TimePeriodQuestion } from "../components/FormComponents/TimePeriodQuestion";
import { YesNoQuestion } from "../components/FormComponents/YesNoQuestion";
import classNames from "classnames";
import {
  anysEmpadronatInferiorAEdat,
  empadronamentABarcelonaInferiorAEmpadronamentACatalunya,
  menorDe120,
  required,
  seemsPostalCode,
  isFromBarcelona
} from "../shared/formValidators";
import {
  focusFirstQuestionWithName,
  namefirstFieldWithError,
} from "../shared/reduxFormTools";
import type { Person, PersonRole } from "../types";
import { change } from "redux-form"; // {change, untouch}
import { onlyNumbers } from "../components/Common/NormalizeCommon";

export type PersonFormInitialValues =
  | Person
  | { is_the_person_in_front_of_the_computer: boolean };

type Props = {
  edat: number,
  esAturat: Boolean,
  noPensio: Boolean,
  esDona: Boolean,
  esFamiliarOUsuari: Boolean,
  esFill: Boolean,
  esFillastre: Boolean,
  esHome: Boolean,
  handleSubmit: Function,
  haTreballatALEstranger6Mesos: Boolean,
  helpTopic: string,
  inscritComADemandantDocupacio: Boolean,
  inscritComADemandantDocupacioLlargaDurada: Boolean,
  gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio: Boolean,
  esgotat_prestacio_contributiva: string,
  isTheUserInFrontOfTheComputer: Boolean,
  membreDeFamiliaReagrupada: Boolean,
  municipiEmpadronament: string,
  anys_empadronat_a_catalunya: number,
  anys_empadronat_a_barcelona: number,
  onCancel: Function,
  potTreballar: Boolean,
  portaDosAnysOMesEmpadronatACatalunya: Boolean,
  rol: PersonRole,
  teAlgunGrauDeDiscapacitatReconegut: Boolean,
  teAlgunGrauDeDependenciaReconegut: Boolean,
  tipusDocumentIdentitat: Boolean,
  treballaPerCompteDAltriParcial: Boolean,
  updating: Boolean,
  tePrestacioContributivaOSubsidi: Boolean,
  vida_independent: number,
  //teVehicle: number
};

const formName = "PersonForm";

let PersonFormComponent = (props: Props) => {
  let {
    form,
    edat,
    esAturat,
    noPensio,
    esDona,
    esFamiliarOUsuari,
    esFill,
    esFillastre,
    esHome,
    handleSubmit,
    helpTopic,
    haTreballatALEstranger6Mesos,
    // inscritComADemandantDocupacioLlargaDurada,
    inscritComADemandantDocupacio,
    isTheUserInFrontOfTheComputer,
    gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio,
    esgotat_prestacio_contributiva,
    membreDeFamiliaReagrupada,
    municipiEmpadronament,
    anys_empadronat_a_catalunya,
    anys_empadronat_a_barcelona,
    es_escolaritzat_entre_P3_i_4rt_ESO,
    potTreballar,
    haFetIrpf,
    teCertificatIrpf,
    portaDosAnysOMesEmpadronatACatalunya,
    teAlgunGrauDeDiscapacitatReconegut,
    teAlgunGrauDeDependenciaReconegut,
    tipusDocumentIdentitat,
    treballaPerCompteDAltriParcial,
    tePrestacioContributivaOSubsidi,
    vidaIndependent,
    updating,
    estudis_necessitat_especifica,
    grau_discapacitat,
    shouldAskSituacioLaboral,
    situacioLaboralInitial,
    estudisprevists
    //teVehicle
  } = props;


  const buildTranslationContext = (items: Array<string>) => ({
    context: items.join("_"),
  });
  const personDecider = () =>
    isTheUserInFrontOfTheComputer ? "second" : "third";
  const sexDecider = () => (esDona ? "feminine" : "masculine");
  const personTranslationContext = buildTranslationContext([personDecider()]);
  const personAndSexTranslationContext = buildTranslationContext([
    personDecider(),
    sexDecider(),
  ]);
  const sexTranslationContext = buildTranslationContext([sexDecider()]);
  const i18nKey = (keyname: string, context: Object) => ({
    i18nKey: [keyname, context.context].join("_"),
  });

  function cleanFields(fields, defaultValue = "") {
    fields.forEach((field) => {
      props.dispatch(change(formName, field, defaultValue));
    });
    return null; // <Fragment></Fragment>;
  }

  let labelIngressosKey;
  if (props.haFetIrpf) { labelIngressosKey = "base_imponible_general"; }
  else if (props.teCertificatIrpf) { labelIngressosKey = "imputables_IRPF"; }
  else { labelIngressosKey = "ingressos_bruts"; }

  if (!shouldAskSituacioLaboral) props.dispatch(change(formName, "situacio_laboral", situacioLaboralInitial));

  // Assignem l'icona d'ajuda a situacio_laboral depenent del valor de situacio_laboral_init. 
  // Sols els valors altres_pensions i pensio_jubilacio tenen icona.
  const situacioLaboralHelpIdentifiers = {
    "altres_pensions": "situacio_laboral_altres_pensions",
    "pensio_jubilacio": "situacio_laboral"
  }
  const situacioLaboralHelpIconIdentifier = situacioLaboralHelpIdentifiers[situacioLaboralInitial] || null;

  // Per ingressos_bruts també hem de decidir quin text d'ajuda possar. En aquest cas té a veure amb si ha fet o no la declaració d'IRPF.
  let ingressosBrutsHelpIdentifier = null;
  if ((haFetIrpf !== undefined) && haFetIrpf) {
    ingressosBrutsHelpIdentifier = "ingressos_bruts";
  } else {
    ingressosBrutsHelpIdentifier = (teCertificatIrpf) ? "ingressos_bruts_certificat" : "ingressos_bruts_no_certificat"
  }

  return (
    <AppFormContainer>
      <AppFormTitle iconName="persona">
        <Trans {...i18nKey("titol", personTranslationContext)}>
          Informació sobre tu
        </Trans>
      </AppFormTitle>
      <AppForm>
        <form onSubmit={handleSubmit}>
          <Field component="input" name="id" type="hidden" />
          <Field
            component="input"
            name="is_the_user_in_front_of_the_computer"
            type="hidden"
          />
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
                  <Trans i18nKey="informacio_personal">
                    Informació personal
                  </Trans>
                </FormSubTitle>
                <Question
                  formname={formName}
                  name="nom"
                  component={renderTextField}
                  validate={[required]}
                  autoFocus
                  label={i18nKey("nom", personTranslationContext)}
                />

                <MultipleAnswerQuestion
                  formname={formName}
                  label={{ i18nKey: "sexe" }}
                  name="sexe"
                  validate={[required]}
                >
                  <MenuItem value="dona">
                    <Trans i18nKey="femeni">Femení</Trans>
                  </MenuItem>
                  <MenuItem value="home">
                    <Trans i18nKey="masculi">Masculí</Trans>
                  </MenuItem>
                </MultipleAnswerQuestion>

                <TimePeriodQuestion
                  formname={formName}
                  name="edat"
                  validate={[menorDe120, required]}
                  label={i18nKey("edat", personTranslationContext)}
                />

                {!isTheUserInFrontOfTheComputer && (esHome || esDona) && (
                  <MultipleAnswerQuestion
                    formname={formName}
                    name="relacio_parentiu"
                    label={i18nKey("relacio_parentiu", sexTranslationContext)}
                    validate={[required]}
                  >
                    {edat >= 18 && (
                      <MenuItem value="parella">
                        <Trans i18nKey="parella">Cònjuge / parella</Trans>
                      </MenuItem>
                    )}
                    )
                    <MenuItem value="fill">
                      <Trans {...i18nKey("fill", sexTranslationContext)}>
                        Fill/a
                      </Trans>
                    </MenuItem>
                    <MenuItem value="fillastre">
                      <Trans {...i18nKey("fillastre", sexTranslationContext)}>
                        Fillastre/a (o fill/a de la parella actual)
                      </Trans>
                    </MenuItem>
                    <MenuItem value="net">
                      <Trans {...i18nKey("net", sexTranslationContext)}>
                        Nét/a
                      </Trans>
                    </MenuItem>
                    <MenuItem value="infant_acollit">
                      <Trans i18nKey="infant_acollit">
                        Infant en acolliment
                      </Trans>
                      <Icon>info</Icon>
                    </MenuItem>
                    {edat >= 18 && (
                      <MenuItem value="pare">
                        <Trans {...i18nKey("pare", sexTranslationContext)}>
                          Pare o mare
                        </Trans>
                      </MenuItem>
                    )}
                    {edat >= 18 && (
                      <MenuItem value="avi">
                        <Trans {...i18nKey("avi", sexTranslationContext)}>
                          Avi / Àvia
                        </Trans>
                      </MenuItem>
                    )}
                    {edat >= 18 && (
                      <MenuItem value="sogre">
                        <Trans {...i18nKey("sogre", sexTranslationContext)}>
                          Sogre/a
                        </Trans>
                      </MenuItem>
                    )}
                    <MenuItem value="germa">
                      <Trans {...i18nKey("germa", sexTranslationContext)}>
                        Germà/germana
                      </Trans>
                    </MenuItem>
                    {edat >= 18 && (
                      <MenuItem value="cunyat">
                        <Trans {...i18nKey("cunyat", sexTranslationContext)}>
                          Cunyat/da
                        </Trans>
                      </MenuItem>
                    )}
                    {edat >= 18 && (
                      <MenuItem value="gendre">
                        <Trans {...i18nKey("gendre", sexTranslationContext)}>
                          Gendre/Nora/Parella del meu fill/a
                        </Trans>
                      </MenuItem>
                    )}
                    <MenuItem value="altres">
                      <Trans i18nKey="altres_familiars">Altres familiars</Trans>
                    </MenuItem>
                    <MenuItem value="cap">
                      <Trans i18nKey="cap_relacio_parentiu">
                        Sense relació de parentiu
                      </Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>
                )}

                {esFamiliarOUsuari && (
                  <Fragment>
                    <Typography gutterBottom />
                    <FormSubTitle>
                      <Trans i18nKey="informacio_sobre_el_padro">
                        Informació sobre el padró
                      </Trans>
                    </FormSubTitle>

                    <MultipleAnswerQuestion
                      formname={formName}
                      name="tipus_document_identitat"
                      label="tipus_document_identitat"
                      validate={[required]}
                    >
                      <MenuItem value="DNI">
                        <Trans i18nKey="dni">DNI</Trans>
                      </MenuItem>
                      <MenuItem value="tie">
                        <Trans i18nKey="tie">TIE</Trans>
                      </MenuItem>
                      <MenuItem value="registre_ciutadans">
                        <Trans i18nKey="registre_ciutadans">
                          Estàs inscrit al registre de ciutadans comunitaris
                        </Trans>
                      </MenuItem>

                        <MenuItem value="familiar_ue">
                          <Trans i18nKey="familiar_ue">
                            __NOT_TRANSLATED__
                          </Trans>
                        </MenuItem>

                      <MenuItem value="sollicitud_asil">
                        <Trans i18nKey="sollicitud_asil">
                          Tens una sol·licitud d'asil en tràmit
                        </Trans>
                      </MenuItem>
                      <MenuItem value="passaport">
                        <Trans i18nKey="passaport">Passaport</Trans>
                      </MenuItem>
                      <MenuItem value="altres">
                        <Trans i18nKey="altres_documents_identitat">
                          Altres
                        </Trans>
                      </MenuItem>
                    </MultipleAnswerQuestion>
                  </Fragment>
                )}

                {esFamiliarOUsuari &&
                  esDona &&
                  tipusDocumentIdentitat === "passaport" &&
                  portaDosAnysOMesEmpadronatACatalunya && (
                    <YesNoQuestion
                      formname={formName}
                      name="membre_de_familia_reagrupada"
                      validate={[required]}
                      label={i18nKey(
                        "membre_de_familia_reagrupada",
                        personTranslationContext,
                      )}
                    />
                  )}

                {esFamiliarOUsuari && membreDeFamiliaReagrupada && (
                  <YesNoQuestion
                    formname={formName}
                    name="es_una_persona_divorciada"
                    validate={[required]}
                    label={i18nKey(
                      "es_una_persona_divorciada",
                      personAndSexTranslationContext,
                    )}
                  />
                )}

                {esFamiliarOUsuari && (
                  <MultipleAnswerQuestion
                    formname={formName}
                    name="municipi_empadronament"
                    label={i18nKey(
                      "municipi_empadronament",
                      personAndSexTranslationContext,
                    )}
                    validate={[required]}
                    disabled={!isTheUserInFrontOfTheComputer}
                  >
                    <MenuItem value="barcelona">
                      <Trans i18nKey="barcelona">Barcelona</Trans>
                    </MenuItem>
                    <MenuItem value="altres">
                      <Trans i18nKey="altres_municipis_catalans">
                        Altres municipis catalans
                      </Trans>
                    </MenuItem>
                    <MenuItem value="empadronat_a_esp">
                      <Trans i18nKey="empadronat_a_esp">
                        Altres municipis de l'estat espanyol
                      </Trans>
                    </MenuItem>
                    <MenuItem value="no_empadronat_a_esp">
                      <Trans
                        {...i18nKey(
                          "no_empadronat_a_esp",
                          sexTranslationContext,
                        )}
                      >
                        __NOT TRANSLATED__
                      </Trans>
                    </MenuItem>
                  </MultipleAnswerQuestion>
                )}

                {(esFamiliarOUsuari && (municipiEmpadronament === "barcelona" || municipiEmpadronament === "altres") && (
                  <TimePeriodQuestion
                    formname={formName}
                    name="anys_empadronat_a_catalunya"
                    validate={[
                      anysEmpadronatInferiorAEdat,
                      menorDe120,
                      required,
                    ]}
                    label={i18nKey(
                      "anys_empadronat_a_catalunya",
                      personAndSexTranslationContext,
                    )}
                  />
                )) ||
                  (anys_empadronat_a_catalunya !== undefined &&
                    cleanFields(["anys_empadronat_a_catalunya"]))}

                {(esFamiliarOUsuari && (municipiEmpadronament === "barcelona") && (
                  <TimePeriodQuestion
                    formname={formName}
                    name="anys_empadronat_a_barcelona"
                    validate={[
                      anysEmpadronatInferiorAEdat,
                      menorDe120,
                      empadronamentABarcelonaInferiorAEmpadronamentACatalunya,
                      required,
                    ]}
                    label={i18nKey(
                      "anys_empadronat_a_barcelona",
                      personAndSexTranslationContext,
                    )}
                  />
                )) ||
                  (anys_empadronat_a_barcelona !== undefined &&
                    cleanFields(["anys_empadronat_a_barcelona"]))}

                {(esFamiliarOUsuari && (municipiEmpadronament === "barcelona" || municipiEmpadronament === "altres") && (
                  <Question
                    formname={formName}
                    name="codi_postal_empadronament"
                    component={renderTextField}
                    placeholder="08000"
                    normalize={onlyNumbers}
                    validate={(municipiEmpadronament === "barcelona") ? [seemsPostalCode, required, isFromBarcelona] : [seemsPostalCode, required]}
                    label="codi_postal_empadronament"
                    InputProps={{
                      readOnly: !isTheUserInFrontOfTheComputer,
                    }}
                  />
                ))}
                {/* || (codi_postal_empadronament !== undefined && cleanFields(["codi_postal_empadronament"])) */}

                {esFamiliarOUsuari && potTreballar && (
                  <Fragment>
                    <FormSubTitle>
                      <Trans i18nKey="situacio_laboral_title">
                        Situació laboral
                      </Trans>
                    </FormSubTitle>

                    <MultipleAnswerQuestion
                      formname={formName}
                      name="situacio_laboral_init"
                      label={i18nKey(
                        "situacio_laboral_init",
                        personTranslationContext,
                      )}
                      validate={[required]}
                    >
                      <MenuItem value="estic_treballant">
                        <Trans
                          {...i18nKey(
                            "estic_treballant",
                            personTranslationContext,
                          )}
                        >
                          estic_treballant
                        </Trans>
                      </MenuItem>
                      <MenuItem value="aturat">
                        <Trans {...i18nKey("aturat", personTranslationContext)}>
                          aturat
                        </Trans>
                      </MenuItem>
                      <MenuItem value="estudiant">
                        <Trans i18nKey="estudiant">estudiant</Trans>
                      </MenuItem>
                      <MenuItem value="pensio_jubilacio">
                        <Trans i18nKey="pensio_jubilacio">
                          pensio_jubilacio
                        </Trans>
                      </MenuItem>
                      <MenuItem value="altres_pensions">
                        <Trans i18nKey="altres_pensions">altres_pensions</Trans>
                      </MenuItem>
                      <MenuItem value="altres">
                        <Trans i18nKey="altres_situacions">altres</Trans>
                      </MenuItem>
                    </MultipleAnswerQuestion>

                    {(shouldAskSituacioLaboral && (
                      <MultipleAnswerQuestion
                        formname={formName}
                        name="situacio_laboral"
                        label={i18nKey(
                          "situacio_laboral",
                          personTranslationContext,
                        )}
                        validate={[required]}
                        helpIconIdentifier={situacioLaboralHelpIconIdentifier}
                      >
                        {props.situacioLaboralInitial ===
                          "estic_treballant" && (
                          <MenuItem value="treball_compte_propi">
                            <Trans i18nKey="treball_compte_propi">
                              Treballa per compte propi
                            </Trans>
                          </MenuItem>
                        )}
                        {props.situacioLaboralInitial ===
                          "estic_treballant" && (
                          <MenuItem value="treball_compte_daltri_jornada_complerta">
                            <Trans i18nKey="treball_per_compte_daltri">
                              Contracte de treball a jornada completa
                            </Trans>
                          </MenuItem>
                        )}
                        {props.situacioLaboralInitial ===
                          "estic_treballant" && (
                          <MenuItem value="treball_compte_daltri_jornada_parcial">
                            <Trans i18nKey="altri_jornada_parcial">
                              Contracte de treball a jornada parcial
                            </Trans>
                          </MenuItem>
                        )}

                        {props.situacioLaboralInitial ===
                          "pensio_jubilacio" && (
                          <MenuItem value="jubilacio_contributiva">
                            <Trans i18nKey="jubilacio_contributiva">
                              jubilacio_contributiva
                            </Trans>
                          </MenuItem>
                        )}

                        {props.situacioLaboralInitial ===
                          "pensio_jubilacio" && (
                          <MenuItem value="jubilacio_no_contributiva">
                            <Trans i18nKey="jubilacio_no_contributiva">
                              jubilacio_no_contributiva
                            </Trans>
                          </MenuItem>
                        )}

                        {props.situacioLaboralInitial === "altres_pensions" && (
                          <MenuItem value="pensio_viudetat">
                            <Trans i18nKey="pensio_viudetat">
                              pensio_viudetat
                            </Trans>
                          </MenuItem>
                        )}
                        {props.situacioLaboralInitial === "altres_pensions" && (
                          <MenuItem value="pensio_orfandat">
                            <Trans i18nKey="pensio_orfandat">
                              pensio_orfandat
                            </Trans>
                          </MenuItem>
                        )}
                        {props.situacioLaboralInitial === "altres_pensions" && (
                          <MenuItem value="incapacitat_permanent_invalidesa">
                            <Trans
                              {...i18nKey(
                                "incapacitat_permanent",
                                sexTranslationContext,
                              )}
                            >
                              incapacitat_permanent_invalidesa
                            </Trans>
                          </MenuItem>
                        )}
                        {props.situacioLaboralInitial === "altres_pensions" && (
                          <MenuItem value="pensio_no_contributiva_invalidesa">
                            <Trans i18nKey="pensio_no_contributiva_invalidesa">
                              pensio_no_contributiva_invalidesa
                            </Trans>
                          </MenuItem>
                        )}
                        {props.situacioLaboralInitial === "altres_pensions" && (
                          <MenuItem value="sovi">
                            <Trans i18nKey="sovi">SOVI</Trans>
                          </MenuItem>
                        )}
                      </MultipleAnswerQuestion>
                    )) || (
                      <Field
                        component="input"
                        name="situacio_laboral"
                        type="hidden"
                      />
                    )}

                    {potTreballar && (
                      <YesNoQuestion
                        formname={formName}
                        name="esta_o_ha_estat_en_erto"
                        validate={[required]}
                        label={i18nKey(
                          "es_troba_en_erto",
                          personTranslationContext,
                        )}
                      />
                    )}

                    {esFamiliarOUsuari && noPensio && potTreballar && (
                      <Fragment>
                        <YesNoQuestion
                          formname={formName}
                          name="inscrit_com_a_demandant_docupacio"
                          validate={[required]}
                          label={i18nKey(
                            "inscrit_com_a_demandant_docupacio",
                            personAndSexTranslationContext,
                          )}
                        />

                        {inscritComADemandantDocupacio && (
                          <YesNoQuestion
                            formname={formName}
                            name="inscrit_com_a_demandant_docupacio_mes_de_12_mesos"
                            validate={[required]}
                            label={i18nKey(
                              "inscrit_com_a_demandant_docupacio_mes_de_12_mesos",
                              personAndSexTranslationContext,
                            )}
                          />
                        )}

                        {esAturat && !inscritComADemandantDocupacio && (
                          <YesNoQuestion
                            formname={formName}
                            name="en_els_ultims_12_mesos_ha_fet_baixa_voluntaria_de_la_feina"
                            validate={[required]}
                            label={i18nKey(
                              "en_els_ultims_12_mesos_ha_fet_baixa_voluntaria_de_la_feina",
                              personTranslationContext,
                            )}
                          />
                        )}
                      </Fragment>
                    )}

                    {esFamiliarOUsuari &&
                      (tipusDocumentIdentitat === "DNI" ||
                        tipusDocumentIdentitat === "NIE") &&
                      (esAturat || treballaPerCompteDAltriParcial) && (
                        <YesNoQuestion
                          formname={formName}
                          name="ha_treballat_a_l_estranger_6_mesos"
                          validate={[required]}
                          label={i18nKey(
                            "ha_treballat_a_l_estranger_6_mesos",
                            personTranslationContext,
                          )}
                        />
                      )}

                    {haTreballatALEstranger6Mesos && (
                      <YesNoQuestion
                        formname={formName}
                        name="ha_treballat_a_l_estranger_6_mesos_i_ha_retornat_en_els_ultims_12_mesos"
                        validate={[required]}
                        label={i18nKey(
                          "ha_treballat_a_l_estranger_6_mesos_i_ha_retornat_en_els_ultims_12_mesos",
                          personTranslationContext,
                        )}
                      />
                    )}
                  </Fragment>
                )}

                {potTreballar !== undefined &&
                  (potTreballar && 
                    <Fragment>
                      <FormSubTitle>
                        <Trans i18nKey="ingressos_title">Ingressos</Trans>
                      </FormSubTitle>

                    
                      <YesNoQuestion
                        formname={formName}
                        name="ha_fet_irpf"
                        validate={[required]}
                        label={i18nKey(
                          "haFetIrpf",
                          personTranslationContext,
                        )}
                        />

                      {haFetIrpf !== undefined && !haFetIrpf &&
                      <YesNoQuestion
                        formname={formName}
                        name="te_certificat_irpf"
                        validate={[required]}
                        label={i18nKey(
                          "teCertificatIrpf",
                          personTranslationContext,
                        )}
                        />
                      }

                      {((haFetIrpf !== undefined && haFetIrpf) || (teCertificatIrpf !== undefined)) &&
                      <MoneyQuestion
                        formname={formName}
                        name="ingressos_bruts"
                        validate={[required]}
                        label={i18nKey(
                          labelIngressosKey,
                          personTranslationContext,
                        )}
                        helpIconIdentifier={ingressosBrutsHelpIdentifier}
                      />
                      }


                      <MoneyQuestion
                        formname={formName}
                        name="ingressos_bruts_ultims_dos_mesos"
                        validate={[required]}
                        label={i18nKey(
                          "ingressos_bruts_ultims_dos_mesos",
                          personTranslationContext,
                        )}
                      />

                      {(esFamiliarOUsuari && inscritComADemandantDocupacio && (
                        <YesNoQuestion
                          formname={formName}
                          name="gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio"
                          validate={[required]}
                          label={i18nKey(
                            "gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio",
                            personTranslationContext,
                          )}
                        />
                      )) || cleanFields(["gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio"])}

                      {/* TODO: nova pregunta per futura demanda de mapa */}
                      {(gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio !== undefined) && (!gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio) && (
                        <YesNoQuestion
                          formname={formName}
                          name="esgotat_prestacio_contributiva"
                          validate={[required]}
                          label={i18nKey(
                            "esgotat_prestacio_contributiva",
                            personTranslationContext,
                          )}
                        />
                      )}

                      {/* TODO: nova pregunta per futura demanda de mapa */}
                      {(!gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio) && (esgotat_prestacio_contributiva !== undefined) && (esgotat_prestacio_contributiva) && (
                      <MultipleAnswerQuestion
                        formname={formName}
                        name="duracio_prestacio_esgotada"
                        label={i18nKey(
                          "duracio_prestacio_esgotada",
                          personTranslationContext,
                        )}
                        validate={[required]}
                      >
                        <MenuItem value="entre_4_i_12m">
                          <Trans i18nKey="entre_4_i_12m">entre_4_i_12m</Trans>
                        </MenuItem>
                        <MenuItem value="m12_o_mes">
                          <Trans i18nKey="m12_o_mes">12m_o_mes</Trans>
                        </MenuItem>
                        <MenuItem value="cap_anteriors">
                          <Trans i18nKey="cap_anteriors">cap_anteriors</Trans>
                        </MenuItem>
                      </MultipleAnswerQuestion>
                      )}

                      {(municipiEmpadronament === "barcelona" ||
                        municipiEmpadronament === "altres") &&
                        (tePrestacioContributivaOSubsidi !== undefined) && 
                        (tePrestacioContributivaOSubsidi) && (
                          <YesNoQuestion
                            formname={formName}
                            name="percep_prestacio_menys_de_salari_minim"
                            validate={[required]}
                            label={i18nKey(
                              "percep_prestacio_menys_de_salari_minim",
                              personTranslationContext,
                            )}
                          />
                        )}

                      {esFamiliarOUsuari && esAturat && (
                        <YesNoQuestion
                          formname={formName}
                          name="percep_prestacions_incompatibles_amb_la_feina"
                          validate={[required]}
                          label={i18nKey(
                            "percep_prestacions_incompatibles_amb_la_feina",
                            personTranslationContext,
                          )}
                        />
                      )}

                      {(municipiEmpadronament === "barcelona" ||
                        municipiEmpadronament === "altres") &&
                        !tePrestacioContributivaOSubsidi && (
                          <YesNoQuestion
                            formname={formName}
                            name="percep_ajut_serveis_socials_municipals"
                            validate={[required]}
                            label={i18nKey(
                              "percep_ajut_serveis_socials_municipals",
                              personTranslationContext,
                            )}
                          />
                        )}
                    </Fragment>
                  )}

                {esFamiliarOUsuari && (
                  <Fragment>
                    <FormSubTitle>
                      <Trans i18nKey="situacio_personal">
                        Situació personal
                      </Trans>
                    </FormSubTitle>

                    {edat > 17 && edat < 23 && (
                      <YesNoQuestion
                        formname={formName}
                        name="prove_de_centre_tutelat"
                        validate={[required]}
                        label={i18nKey(
                          "prove_de_centre_tutelat",
                          personTranslationContext,
                        )}
                      />
                    )}

                    {edat > 17 && (
                      <MultipleAnswerQuestion
                        formname={formName}
                        name="vida_independent"
                        validate={[required]}
                        label={i18nKey(
                          "vida_independent",
                          personTranslationContext,
                        )}
                      >
                        <MenuItem value="1">
                          <Trans i18nKey="vida_independent_1">
                            Sí, des de fa més d’un any
                          </Trans>
                        </MenuItem>
                        <MenuItem value="2">
                          <Trans i18nKey="vida_independent_2">
                            Sí, des de fa més de dos anys
                          </Trans>
                        </MenuItem>
                        <MenuItem value="0">
                          <Trans i18nKey="vida_independent_no">No</Trans>
                        </MenuItem>
                      </MultipleAnswerQuestion>
                    )}

                    {edat < 30 && vidaIndependent > 0 && (
                      <YesNoQuestion
                        formname={formName}
                        name="alta_ss_12_mesos"
                        validate={[required]}
                        label="alta_ss_12_mesos"
                      />
                    )}

                    <YesNoQuestion
                      formname={formName}
                      name="te_algun_grau_de_discapacitat_reconegut"
                      validate={[required]}
                      label={i18nKey(
                        "te_algun_grau_de_discapacitat_reconegut",
                        personTranslationContext,
                      )}
                    />

                    {(teAlgunGrauDeDiscapacitatReconegut && (
                      <PercentageQuestion
                        formname={formName}
                        name="grau_discapacitat"
                        validate={[required]}
                        label="grau_discapacitat"
                      />
                    )) ||
                      (teAlgunGrauDeDiscapacitatReconegut !== undefined &&
                        cleanFields(["grau_discapacitat"]))}

                    {(teAlgunGrauDeDiscapacitatReconegut && (
                      <YesNoQuestion
                        formname={formName}
                        name="mobilitat_reduida"
                        validate={[required]}
                        label="mobilitat_reduida"
                      />
                    )) ||
                      (teAlgunGrauDeDiscapacitatReconegut !== undefined &&
                        cleanFields(["mobilitat_reduida"]))}

                    <YesNoQuestion
                      formname={formName}
                      name="te_algun_grau_de_dependencia_reconegut"
                      validate={[required]}
                      label={i18nKey(
                        "te_algun_grau_de_dependencia_reconegut",
                        personTranslationContext,
                      )}
                    />
                    {teAlgunGrauDeDependenciaReconegut && (
                      <MultipleAnswerQuestion
                        formname={formName}
                        name="grau_dependencia"
                        label="grau_dependencia"
                        validate={[required]}
                      >
                        <MenuItem value={1}>
                          <Trans i18nKey="dependencia_grau_1">
                            Grau I (Dependència moderada)
                          </Trans>
                        </MenuItem>
                        <MenuItem value={2}>
                          <Trans i18nKey="dependencia_grau_2">
                            Grau II (Dependència severa)
                          </Trans>
                        </MenuItem>
                        <MenuItem value={3}>
                          <Trans i18nKey="dependencia_grau_3">
                            Grau III (Gran dependència)
                          </Trans>
                        </MenuItem>
                        <MenuItem value={0}>
                          <Trans i18nKey="dependencia_grau_0">
                            Sense reconeixement de dependència
                          </Trans>
                        </MenuItem>
                      </MultipleAnswerQuestion>
                    )}

                    {potTreballar && esDona && (
                      <YesNoQuestion
                        formname={formName}
                        name="victima_violencia_de_genere"
                        validate={[required]}
                        label={i18nKey(
                          "victima_violencia_de_genere",
                          personTranslationContext,
                        )}
                      />
                    )}

                    {potTreballar && esHome && (
                      <YesNoQuestion
                        formname={formName}
                        name="victima_violencia_domestica"
                        validate={[required]}
                        label={i18nKey(
                          "victima_violencia_domestica",
                          personTranslationContext,
                        )}
                      />
                    )}

                    {(edat > 2 && edat <= 16 && (
                      <YesNoQuestion
                        formname={formName}
                        name="es_escolaritzat_entre_P3_i_4rt_ESO"
                        validate={[required]}
                        label={i18nKey(
                          "es_escolaritzat_entre_P3_i_4rt_ESO",
                          sexTranslationContext,
                        )}
                      />
                    )) || (es_escolaritzat_entre_P3_i_4rt_ESO !== undefined &&
                    cleanFields(["es_escolaritzat_entre_P3_i_4rt_ESO"]))}

                    {edat >= 18 && edat < 23 && !(esFill || esFillastre) && (
                      <YesNoQuestion
                        formname={formName}
                        name="es_orfe_dels_dos_progenitors"
                        validate={[required]}
                        label={i18nKey(
                          "es_orfe_dels_dos_progenitors",
                          sexTranslationContext,
                        )}
                      />
                    )}

                    <YesNoQuestion
                      formname={formName}
                      name="beneficiari_de_prestacio_residencial"
                      validate={[required]}
                      label={i18nKey(
                        "beneficiari_de_prestacio_residencial",
                        personAndSexTranslationContext,
                      )}
                    />

                    {((edat >= 2 && grau_discapacitat < 33) ||
                      !teAlgunGrauDeDiscapacitatReconegut ||
                      edat >= 14) && (
                      <Fragment>
                        {edat >= 14 && (
                          <MultipleAnswerQuestion
                            formname={formName}
                            name="estudis_propers"
                            label="estudis_propers"
                            validate={[required]}
                          >
                            <MenuItem value="batxillerat">
                              <Trans i18nKey="batxillerat">Batxillerat</Trans>
                            </MenuItem>
                            <MenuItem value="educacio_especial">
                              <Trans i18nKey="educacio_especial">
                                Educació especial
                              </Trans>
                            </MenuItem>
                            <MenuItem value="fp_basic">
                              <Trans i18nKey="fp_basic">
                                Formació professional de grau bàsic
                              </Trans>
                            </MenuItem>
                            <MenuItem value="cfp">
                              <Trans i18nKey="cfp">
                                Cicles de Formació Professional de grau mitjà i
                                de grau superior
                              </Trans>
                            </MenuItem>
                            <MenuItem value="curs">
                              <Trans i18nKey="curs">
                                Cursos d'accés i cursos de preparació per a les
                                proves d'accés a la formació professional
                              </Trans>
                            </MenuItem>
                            <MenuItem value="art">
                              <Trans i18nKey="art">
                                Ensenyaments artístics
                              </Trans>
                            </MenuItem>
                            <MenuItem value="esports">
                              <Trans i18nKey="esports">
                                Ensenyaments esportius
                              </Trans>
                            </MenuItem>
                            <MenuItem value="religio">
                              <Trans i18nKey="religio">
                                Estudis religiosos superiors
                              </Trans>
                            </MenuItem>
                            <MenuItem value="idiomes">
                              <Trans i18nKey="idiomes">
                                Estudis d'idiomes realitzats en escoles oficials
                              </Trans>
                            </MenuItem>
                            <MenuItem value="universitari">
                              <Trans i18nKey="universitari">
                                Estudis universitaris
                              </Trans>
                            </MenuItem>
                            <MenuItem value="estudisprevists">
                              <Trans i18nKey="estudisprevists">
                                Sí que ho tinc previst, però encara no sé quins
                              </Trans>
                            </MenuItem>
                            <MenuItem value="noestudisprevists">
                              <Trans i18nKey="noestudisprevists">
                                No tinc previst cursar cap d'aquests estudis
                              </Trans>
                            </MenuItem>
                          </MultipleAnswerQuestion>
                        )}

                        {(edat >= 2 && estudisprevists) &&
                          (grau_discapacitat < 33 ||
                            !teAlgunGrauDeDiscapacitatReconegut) && (
                            <MultipleAnswerQuestion
                              formname={formName}
                              name="estudis_necessitat_especifica"
                              label="estudis_necessitat_especifica"
                              validate={[required]}
                            >
                              {edat >= 6 && (
                                <MenuItem value="altes_capacitats">
                                  <Trans i18nKey="altes_capacitats">
                                    Altes capacitats
                                  </Trans>
                                </MenuItem>
                              )}
                              <MenuItem value="transtorns_conducta">
                                <Trans i18nKey="transtorns_conducta">
                                  Trastorns greus de conducta
                                </Trans>
                              </MenuItem>
                              <MenuItem value="transtorns_comunicacio">
                                <Trans i18nKey="transtorns_comunicacio">
                                  Trastorns greus de la comunicació i el
                                  llenguatge
                                </Trans>
                              </MenuItem>
                              <MenuItem value="transtorns_autista">
                                <Trans i18nKey="transtorns_autista">
                                  Trastorns de l’espectre autista
                                </Trans>
                              </MenuItem>
                              <MenuItem value="no_necessitat">
                                <Trans i18nKey="no_necessitat">
                                  No en tinc cap
                                </Trans>
                              </MenuItem>
                            </MultipleAnswerQuestion>
                          )}
                        {edat >= 14 &&
                          estudis_necessitat_especifica !== undefined &&
                          estudis_necessitat_especifica !== "no_necessitat" && (
                            <MultipleAnswerQuestion
                              formname={formName}
                              name="estudis_actuals"
                              label="estudis_actuals"
                              validate={[required]}
                            >
                              <MenuItem value="batxillerat">
                                <Trans i18nKey="batxillerat">Batxillerat</Trans>
                              </MenuItem>
                              <MenuItem value="cfgb">
                                <Trans i18nKey="cfgb">
                                  Cicles Formatius de Grau Bàsic
                                </Trans>
                              </MenuItem>
                              <MenuItem value="cfg">
                                <Trans i18nKey="cfg">
                                  Cicles formatius de grau mitjà i superior
                                </Trans>
                              </MenuItem>
                              <MenuItem value="art">
                                <Trans i18nKey="art">
                                  Ensenyaments artístics professionals
                                </Trans>
                              </MenuItem>
                              <MenuItem value="transicio_adulta">
                                <Trans i18nKey="fp">
                                  Programes de formació per a la transició a la
                                  vida adulta
                                </Trans>
                              </MenuItem>
                              <MenuItem value="altres_fp">
                                <Trans i18nKey="altres_fp">
                                  Altres programes formatius de formació
                                  professional
                                </Trans>
                              </MenuItem>
                              <MenuItem value="no_curs">
                                <Trans i18nKey="no_curs">No curs</Trans>
                              </MenuItem>
                            </MultipleAnswerQuestion>
                          )}
                      </Fragment>
                    )}
                  </Fragment>
                )}

                {(edat >= 18) && (municipiEmpadronament === "barcelona") && 
                <Fragment>
                      <FormSubTitle>
                        <Trans i18nKey="vehicle_title"></Trans>
                      </FormSubTitle>

                      {/*
                      <YesNoQuestion
                        formname={formName}
                        name="teVehicle"
                        validate={[required]}
                        label={i18nKey(
                          "te_vehicle",
                          personTranslationContext,
                        )}
                        />

                      {teVehicle && (
                      */}

                      <MultipleAnswerQuestion
                        formname={formName}
                        name="tipus_vehicle"
                        label="tipus_vehicle"
                        validate={[required]}
                      >
                      <MenuItem value="no_vehicle"><Trans i18nKey="no_vehicle"></Trans></MenuItem>
                      <MenuItem value="zero_emissions"><Trans i18nKey="vehicle_zero_emissions"></Trans></MenuItem>
                      <MenuItem value="electric"><Trans i18nKey="vehicle_electric"></Trans></MenuItem>
                      <MenuItem value="eco"><Trans i18nKey="vehicle_eco"></Trans></MenuItem>
                      <MenuItem value="biogas"><Trans i18nKey="vehicle_biogas"></Trans></MenuItem>
                      <MenuItem value="hibrid"><Trans i18nKey="vehicle_hibrid"></Trans></MenuItem>
                      <MenuItem value="historic"><Trans i18nKey="vehicle_historic"></Trans></MenuItem>
                      <MenuItem value="cap"><Trans i18nKey="vehicle_cap"></Trans></MenuItem>
                      </MultipleAnswerQuestion>
                    


                </Fragment>}
              </Grid>
            </Grid>
            <Grid item xs={5}>
              <Sticky enabled top={10} bottomBoundary="#stop">
                <Hidden smDown>
                  <DescriptionText currentField={helpTopic} />
                </Hidden>
              </Sticky>
            </Grid>
          </Grid>
          <Grid item id="stop">
            <Grid container direction="row" spacing={2} justify="space-around">
              {(isTheUserInFrontOfTheComputer !== true ||
                updating === true) && (
                <Grid item>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={props.onCancel}
                  >
                    <Trans i18nKey="cancelar">Cancelar</Trans>
                  </Button>
                </Grid>
              )}

              <Grid item>
                <Button
                  className={classNames("hide-print")}
                  variant="contained"
                  color="primary"
                  type="submit"
                  name="ButtonValidar"
                >
                  <Trans i18nKey="validar">Validar</Trans>
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </form>
      </AppForm>
    </AppFormContainer>
  );
};

const PersonFormRedux = reduxForm({
  form: formName,
  onSubmitFail: (error) => {
    focusFirstQuestionWithName(namefirstFieldWithError(error));
  },
})(PersonFormComponent);

const selector = formValueSelector(formName);

const PersonForm = withTranslation("translations")(
  connect((state) => {

    const existsSituacioLaboralInit = selector(state, "situacio_laboral_init") !== undefined;
    const existsSituacioLaboral = selector(state, "situacio_laboral") !== undefined;
    const pensioJubilacio = existsSituacioLaboralInit && selector(state, "situacio_laboral_init") === "pensio_jubilacio";
    const altresPensions = existsSituacioLaboralInit && selector(state, "situacio_laboral_init") === "altres_pensions";
    const pensionsNoTreball = altresPensions && existsSituacioLaboral && ["incapacitat_permanent_invalidesa", "pensio_no_contributiva_invalidesa", "sovi"].includes(selector(state, "situacio_laboral"));
    const pensioDesconeguda = altresPensions && !existsSituacioLaboral;


    const edat = selector(state, "edat");
    const esAturat = selector(state, "situacio_laboral_init") === "aturat";
    // noPensio s'utilitza per quan hi ha una pensió no preguntar per si està inscrit com demandant d'ocupació. És a dir, 
    // quan existeix pensió no se li pregunta. Per evitar preguntar també, assignem com pensió quan s'ha escollit altres, però encara no s'ha 
    // escollit les altres pensions.
    const noPensio = !(pensioJubilacio || pensionsNoTreball || pensioDesconeguda);
    const esDona = selector(state, "sexe") === "dona";
    const esHome = selector(state, "sexe") === "home";
    const esFamiliarOUsuari =
      (typeof selector(state, "relacio_parentiu") !== "undefined" &&
        selector(state, "relacio_parentiu") !== "cap") ||
      selector(state, "is_the_person_in_front_of_the_computer") === true;
    const esFill = selector(state, "relacio_parentiu") === "fill";
    const esFillastre = selector(state, "relacio_parentiu") === "fillastre";
    const haTreballatALEstranger6Mesos = selector(
      state,
      "ha_treballat_a_l_estranger_6_mesos",
    );
    const inscritComADemandantDocupacio = selector(
      state,
      "inscrit_com_a_demandant_docupacio",
    );
    const inscritComADemandantDocupacioLlargaDurada = selector(
      state,
      "inscrit_com_a_demandant_docupacio_mes_de_12_mesos",
    );
    const isTheUserInFrontOfTheComputer = selector(
      state,
      "is_the_person_in_front_of_the_computer",
    );
    const membreDeFamiliaReagrupada = selector(
      state,
      "membre_de_familia_reagrupada",
    );
    const municipiEmpadronament = selector(state, "municipi_empadronament");
    const anys_empadronat_a_catalunya = selector(
      state,
      "anys_empadronat_a_catalunya",
    );
    const es_escolaritzat_entre_P3_i_4rt_ESO = selector(state, "es_escolaritzat_entre_P3_i_4rt_ESO");
    const anys_empadronat_a_barcelona = selector(
      state,
      "anys_empadronat_a_barcelona",
    );
    
    const sentirseSol = selector(state, "sentirse_sol");
    const potTreballar = selector(state, "edat") >= 16;
    const portaDosAnysOMesEmpadronatACatalunya = selector(
      state,
      "porta_dos_anys_o_mes_empadronat_a_catalunya",
    );
    const rol = selector(state, "rol");
    const teAlgunGrauDeDiscapacitatReconegut = selector(
      state,
      "te_algun_grau_de_discapacitat_reconegut",
    );
    const teAlgunGrauDeDependenciaReconegut = selector(
      state,
      "te_algun_grau_de_dependencia_reconegut",
    );
    const tipusDocumentIdentitat = selector(state, "tipus_document_identitat");
    const treballaPerCompteDAltriParcial =
      selector(state, "situacio_laboral") ===
      "treball_compte_daltri_jornada_parcial";
    const tePrestacioContributivaOSubsidi = selector(
      state,
      "gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio",
    );
    const vidaIndependent = selector(state, "vida_independent");
    const helpTopic = state.helpSystem.currentHelpTopic;
    const estudis_necessitat_especifica = selector(
      state,
      "estudis_necessitat_especifica",
    );
    const grau_discapacitat = selector(state, "grau_discapacitat");
    const situacioLaboralInitial = selector(state, "situacio_laboral_init");
    const shouldAskSituacioLaboral = [
      "estic_treballant",
      "pensio_jubilacio",
      "altres_pensions",
    ].includes(situacioLaboralInitial);
    const estudisprevists = selector(state, "estudis_propers") !== "noestudisprevists";

    const haFetIrpf = selector(state, "ha_fet_irpf");
    const teCertificatIrpf = selector(state, "te_certificat_irpf");
    // const teVehicle = selector(state, "teVehicle");
    const gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio = selector(state, "gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio");
    const esgotat_prestacio_contributiva = selector(state, "esgotat_prestacio_contributiva");

    return {
      edat,
      esAturat,
      noPensio,
      esDona,
      esFamiliarOUsuari,
      esFill,
      esFillastre,
      esHome,
      haTreballatALEstranger6Mesos,
      helpTopic,
      inscritComADemandantDocupacio,
      inscritComADemandantDocupacioLlargaDurada,
      gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio,
      esgotat_prestacio_contributiva,
      isTheUserInFrontOfTheComputer,
      membreDeFamiliaReagrupada,
      municipiEmpadronament,
      anys_empadronat_a_catalunya,
      anys_empadronat_a_barcelona,
      es_escolaritzat_entre_P3_i_4rt_ESO,
      haFetIrpf,
      teCertificatIrpf,
      sentirseSol,
      potTreballar,
      portaDosAnysOMesEmpadronatACatalunya,
      rol,
      teAlgunGrauDeDiscapacitatReconegut,
      teAlgunGrauDeDependenciaReconegut,
      tipusDocumentIdentitat,
      vidaIndependent,
      treballaPerCompteDAltriParcial,
      tePrestacioContributivaOSubsidi,
      estudis_necessitat_especifica,
      grau_discapacitat,
      shouldAskSituacioLaboral,
      situacioLaboralInitial,
      estudisprevists
      // teVehicle
    };
  })(PersonFormRedux),
);

export default PersonForm;

export const PrintPersonForm = withTranslation("translations")(PersonFormRedux);
