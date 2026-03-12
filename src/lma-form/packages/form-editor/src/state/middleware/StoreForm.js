import { ADD_PAGE, REMOVE_PAGE, UPDATE_APP, UPDATE_FIELDS } from "../messages";
import { FormServer as Server } from "form-base";

/**
 * Middleware que actualitza la configuració del formulari al servidor.
 * S'agafa l'estat un cop ha sigut actualitzat i s'envia la part del formulari si el missatge
 * tractat requereix persistencia. No envia els camps configurats amb avoidPersistence=true.
 * */
export const StoreFormMiddleware = (prevState, action) => {
  return (next) => (updatedState) => {
    const result = next(updatedState);
    if (
      [ADD_PAGE, REMOVE_PAGE, UPDATE_APP, UPDATE_FIELDS].includes(action.type)
    ) {
      let formToStore = { ...result.form };
      formToStore.pages = formToStore.pages.map((page) => {
        return {
          ...page,
          fields: page.fields.filter((field) => !field.avoidPersistence),
        };
      });
      const server = new Server();
      server.updateForm(formToStore);
    }
    return result;
  };
};
