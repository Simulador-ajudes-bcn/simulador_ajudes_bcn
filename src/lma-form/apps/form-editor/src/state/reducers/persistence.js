import { SET_INITIAL_STATE } from "../messages";

export function persistenceReducer(state, action) {
  switch (action.type) {
    case SET_INITIAL_STATE:
      return action.payload;

    default:
      return null;
  }
}
