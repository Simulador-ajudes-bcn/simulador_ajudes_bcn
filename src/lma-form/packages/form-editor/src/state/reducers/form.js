import {
  ADD_NEW_FIELD,
  ADD_PAGE,
  REMOVE_PAGE,
  UPDATE_APP,
  UPDATE_FIELDS,
  UPDATE_TMP_FIELDS,
  UPDATE_CURRENT_PAGE,
  UPDATE_I18N_CONTEXT,
} from "../messages";

export function formReducer(form, action) {
  switch (action.type) {
    case ADD_PAGE:
    case REMOVE_PAGE:
    case ADD_NEW_FIELD:
    case UPDATE_FIELDS:
    case UPDATE_TMP_FIELDS:
    case UPDATE_CURRENT_PAGE:
      return { ...form, pages: action.payload.pages };

    case UPDATE_APP:
      return { ...form, app: action.payload.app };

    case UPDATE_I18N_CONTEXT:
      return { ...form, i18nContext: action.payload.i18nContext };

    default:
      return form;
  }
}
