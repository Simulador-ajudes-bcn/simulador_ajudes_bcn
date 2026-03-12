import { SET_SAVING } from "../messages";

export const savingReducer = (state, action) => {
  switch (action.type) {
    case SET_SAVING:
      return action.payload;
    default:
      return state || false;
  }
};
