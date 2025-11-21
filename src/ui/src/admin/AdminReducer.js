// @flow
export type AdminState = {
  retrieveSimulationError: string,
};

const initial: AdminState = {
  retrieveSimulationError: "",
  isRecovering: true,
};

export default (state: AdminState = initial, action): AdminsState => {
  switch (action.type) {
    case "RETRIEVE_SIMULATION_ERROR":
      return {
        ...state,
        retrieveSimulationError: action.payload,
      };
    case "SHOW_SIMULATION":
      return {
        ...state,
        isRecovering: false,
      };
    default:
      return state;
  }
};
