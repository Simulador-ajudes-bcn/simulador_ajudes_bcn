// @flow
import type { StepAction } from "./StepsActions";
import type { StepsState } from "./StepsTypes";

const initial: StepsState = {
  button_enabled: false,
  button_visible: false,
  is_show_simulation: false,
  show_resum: false,
  step: "NumberOfPersonsLivingTogether",
  number_of_persons_living_together: undefined,
  retrieveSimulationError: "",
};

export default (
  state: StepsState = initial,
  action: StepAction,
): StepsState => {
  switch (action.type) {
    case "SET_INITIAL_VALUES":
      return {
        ...state,
        isProfessional: action.value.professional
      };
    case "TRANSLATION_LOADED":
      return {
        ...state,
        translationsLoaded: true,
      };
    case "BUTTONS_VISIBLE":
      return {
        ...state,
        button_visible: true,
        state: "",
      };
    case "BUTTONS_DISABLED":
      return {
        ...state,
        button_enabled: false,
        state: "",
      };
    case "BUTTONS_ENABLED":
      return {
        ...state,
        button_enabled: true,
        state: "",
      };
    case "BUTTONS_HIDDEN":
      return {
        ...state,
        button_visible: false,
        state: "",
      };
    case "SHOW_SIMULATION":
      return {
        ...state,
        button_enabled: true,
        button_visible: true,
        number_of_persons_living_together: Object.keys(
          action.payload.form.persones,
        ).length,
        state: "personsList",
        is_show_simulation: true,
      };
    case "START_FETCH_PDF":
      return {
        ...state,
        fetchingPDF: true,
      };
    case "END_FETCH_PDF":
      return {
        ...state,
        fetchingPDF: false,
      };
    case "SHOW_RESUM":
      return {
        ...state,
        show_resum: true,
      };
    case "RETRIEVE_SIMULATION_ERROR":
      return {
        ...state,
        current_step: 3,
        simulation_url_error: true,
      };
    default:
      return state;
  }
};
