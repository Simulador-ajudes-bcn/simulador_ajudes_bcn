import { SET_INITIAL_STATE } from "../../state/messages";

export function createNewState(config) {
  const newState = {
    app: config.app,
    form: config.form,
    navigation:
      config.form.pages.length === 0
        ? {}
        : { page: 0, config: { type: "page", index: 0 } },
  };
  return { type: SET_INITIAL_STATE, payload: newState };
}
