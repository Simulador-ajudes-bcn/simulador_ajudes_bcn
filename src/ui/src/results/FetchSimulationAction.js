//@flow
import type { FamilyData } from "../family/FamilyDataTypes";
import type { PersonsState } from "../types";
import type { ResidenceData } from "../residence/ResidenceTypes";
import ApiClient from "../shared/api/apiClient";

export const START_FETCH_SIMULATION = "START_FETCH_SIMULATION";
export const FETCH_SIMULATION = "FETCH_SIMULATION";
export const FETCH_SIMULATION_ERROR = "FETCH_SIMULATION_ERROR";
export const SHOW_SIMULATION = "SHOW_SIMULATION";
export const RETRIEVE_SIMULATION_ERROR = "RETRIEVE_SIMULATION_ERROR";
export const TIMED_OUT_SIMULATION = "TIMED_OUT_SIMULATION";

const apiClient = new ApiClient();

export type SimulationData = {
  persons: PersonsState,
  residence: ResidenceData,
  family: FamilyData,
};

export const makeSimulation =
  (simulationID: string, simulationData: SimulationData) => (dispatch: any) => {
    dispatch({
      type: START_FETCH_SIMULATION,
    });

    return apiClient
      .makeSimulation(simulationData)
      .then((result) => {
        return dispatch({
          type: FETCH_SIMULATION,
          payload: result,
        });
      })
      .catch((error) => {
        return dispatch({
          type: FETCH_SIMULATION_ERROR,
          payload: error,
        });
      });
  };

export const getSimulation = (simulationId: string) => (dispatch: any) => {
  dispatch({
    type: START_FETCH_SIMULATION,
    payload: {
      simulationID: simulationId,
    },
  });

  return apiClient
    .getSimulation(simulationId.trim())
    .then((result) => {
      return dispatch({
        type: SHOW_SIMULATION,
        payload: {
          initialSimulationId: simulationId,
          form: result.data.form,
          result: result.data,
        },
      });
    })
    .catch((error) => {
      dispatch({
        type: RETRIEVE_SIMULATION_ERROR,
        payload: RETRIEVE_SIMULATION_ERROR,
      });
    });
};
