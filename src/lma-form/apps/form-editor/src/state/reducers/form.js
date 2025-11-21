import {
  ADD_NEW_FIELD,
  ADD_PAGE,
  REMOVE_PAGE,
  UPDATE_FIELDS,
  UPDATE_TMP_FIELDS,
} from "../messages";

export function formReducer(form, action) {
  switch (action.type) {
    case ADD_PAGE:
    case REMOVE_PAGE:
    case ADD_NEW_FIELD:
    case UPDATE_FIELDS:
    case UPDATE_TMP_FIELDS:
      return { ...form, pages: action.payload.pages };

    default:
      return form;
  }
}
