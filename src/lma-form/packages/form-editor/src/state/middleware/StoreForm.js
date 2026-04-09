import {
  ADD_PAGE,
  REMOVE_PAGE,
  UPDATE_CURRENT_PAGE,
  UPDATE_FIELDS,
  SET_SAVING,
  UPDATE_I18N_CONTEXT,
} from "../messages";
import { FormServer as Server } from "form-base";

// Shared debounce timer and dispatch function
let debounceTimer = null;
let globalDispatch = null;
let onFormUpdateCallback = null;

/**
 * Set the callback to be called when form is updated
 * @param {Function} callback - Function to call with { form, response }
 */
export const setFormUpdateCallback = (callback) => {
  onFormUpdateCallback = callback;
};

/**
 * Middleware que actualitza la configuració del formulari al servidor.
 * S'agafa l'estat un cop ha sigut actualitzat i s'envia la part del formulari si el missatge
 * tractat requereix persistencia. No envia els camps configurats amb avoidPersistence=true.
 * Implementa un debounce de 3 segons per evitar guardar massa sovint.
 * */
export const StoreFormMiddleware = (prevState, action) => {
  return (next) => (updatedState) => {
    const result = next(updatedState);
    if (
      [
        ADD_PAGE,
        REMOVE_PAGE,
        UPDATE_CURRENT_PAGE,
        UPDATE_FIELDS,
        UPDATE_I18N_CONTEXT,
      ].includes(action.type)
    ) {
      // Clear existing timer
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      // Get dispatch from the window (we'll set it from the component)
      if (!globalDispatch && window.__formEditorDispatch) {
        globalDispatch = window.__formEditorDispatch;
      }

      // Set saving state to true
      if (globalDispatch) {
        globalDispatch({ type: SET_SAVING, payload: true });
      }

      // Set new timer for 5 seconds
      debounceTimer = setTimeout(async () => {
        let formToStore = { ...result.form };
        formToStore.pages = formToStore.pages.map((page) => {
          return {
            ...page,
            fields: page.fields.filter((field) => !field.avoidPersistence),
          };
        });
        const server = new Server(result.app);
        const response = await server.updateForm(formToStore);

        // Call the callback if provided, otherwise dispatch event for backwards compatibility
        if (onFormUpdateCallback) {
          onFormUpdateCallback({ form: formToStore, response });
        } else {
          document.body.dispatchEvent(
            new CustomEvent("EDITOR_FORM_UPDATED", {
              detail: { form: formToStore, response },
            }),
          );
        }

        // Set saving state to false
        if (globalDispatch) {
          globalDispatch({ type: SET_SAVING, payload: false });
        }
      }, 1000);
    }
    return result;
  };
};
