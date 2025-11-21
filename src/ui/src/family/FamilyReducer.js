// @flow
import type { FamilyDataActions } from "./FamilyDataActions";
import type { FamilyData } from "../types";
import { receivedFamiliesToState } from "./FamilyFunctions";

type FamilyDataState = FamilyData | {};
const init = () => ({ custodies: {} });

export default function (
  state: FamilyDataState = init(),
  action: FamilyDataActions,
): FamilyDataState {
  switch (action.type) {
    case "ADD_FAMILY_DATA":
      return action.familyData;
    case "ADD_PERSON":
    case "UPDATE_PERSON":
    case "REMOVE_PERSON":
      return init();
    case "SHOW_SIMULATION":
      return receivedFamiliesToState(action.payload.form.families);
    default:
      return state;
  }
}
