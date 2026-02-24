import {
  ACTIVATE_APP,
  ACTIVATE_PAGE,
  ACTIVATE_FIELD,
  ADD_PAGE,
} from "../messages";

export function navigationReducer(navigation, action) {
  switch (action.type) {
    case ACTIVATE_APP:
      return {
        ...navigation,
        config: { type: "app" },
      };

    case ACTIVATE_PAGE:
      return {
        ...navigation,
        page: action.payload.page,
        config: action.payload.config,
      };

    case ACTIVATE_FIELD:
      return {
        ...navigation,
        config: action.payload.config,
      };

    case ADD_PAGE:
      const newPageIndex = action.payload.pages.length - 1;
      return {
        ...navigation,
        page: newPageIndex,
        config: { type: "page", index: newPageIndex },
      };

    default:
      return navigation;
  }
}
