import React from "react";
import { Trans, withTranslation } from "react-i18next";
import StepsComponent from "../components/Steps/StepsComponent";
import FamilyForm from "../family/FamilyForm";
import PersonsPage from "../persons/PersonsPage";
import ResidenceForm from "../residence/ResidenceForm";
import ResultsPage from "../results/ResultsPage";
import { useParams } from "react-router-dom";

export const areMenors = (persons) => {
  const menors = persons
    .valueSeq()
    .toArray()
    .filter((persona) => persona.edat < 18);
  return menors.length > 0;
};

const shouldShowFamilyStep = (state) => {
  return true; // areMenors(state.persons);
};

export const steps = [
  {
    id: "person",
    label: <Trans i18nKey="persones_que_conviuen">Persones que conviuen</Trans>,
    optional: false,
    component: <PersonsPage />,
    icon: "persona", //Icono de persona perfil
  },
  {
    id: "family",
    label: (
      <Trans i18nKey="families_nombroses_o_amb_menors">
        Families nombroses o amb menors
      </Trans>
    ),
    optional: false,
    shouldShowStep: shouldShowFamilyStep,
    validateFormToEnableNext: "FamilyForm",
    component: <FamilyForm form="FamilyForm" />,
    icon: "familia", // Icono de familia, niños corriendo
  },
  {
    id: "residence",
    label: <Trans i18nKey="domicili_i_patrimoni">Domicili i patrimoni</Trans>,
    optional: false,
    validateFormToEnableNext: "ResidenceForm",
    component: <ResidenceForm form="ResidenceForm" />,
    icon: "domicili", // Icono Casa
  },
  {
    id: "results",
    label: <Trans i18nKey="resultats">Resultats</Trans>,
    optional: false,
    component: <ResultsPage />,
    icon: "resultats", // Icono Billete
  },
];

export const isRecovering = (props) => {
  return (
    props.location.pathname === "/simulacio" ||
    props.location.pathname.startsWith("/simulacio/") ||
    props.location.pathname === "/admin"
  );
};

const WizardPage = (props) => {
  const { simulationId } = useParams();
  return (
    <StepsComponent
      stepperClassName="screen-only"
      steps={steps}
      isRecovering={isRecovering(props)}
      simulationId={simulationId}
    />
  );
};

export default withTranslation("translations")(WizardPage);
