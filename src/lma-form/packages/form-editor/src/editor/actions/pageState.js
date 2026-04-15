import {
  UPDATE_CURRENT_STATE,
  VALIDATE_CURRENT_PAGE,
  SET_PAGE_STATE,
} from "../../state/messages";
import { getPageRenderer } from "form-base";

/**
 * Update the _current state while editing a field
 * @param {string} fieldName - Field name
 * @param {any} value - Field value
 * @param {Object} currentState - Current _current state
 * @returns {Object} Redux action
 */
export const updateCurrentState = (fieldName, value, currentState) => {
  return {
    type: UPDATE_CURRENT_STATE,
    payload: {
      currentState: {
        ...currentState,
        [fieldName]: value,
      },
    },
  };
};

/**
 * Validate and commit the current page state
 * @param {Object} page - Current page object
 * @param {Object} currentState - Current _current state
 * @param {Function} onValidationError - Callback if validation fails
 * @returns {Object|null} Redux action or null if validation fails
 */
export const validateAndCommitPage = (
  page,
  currentState,
  onValidationError,
) => {
  const pageName = page.name || "unnamed-page";
  const pageType = page.type || "standard";

  // Get the page renderer to check if it has a validate function
  const PageRenderer = getPageRenderer(pageType);

  // If the page renderer has a validate function, call it
  if (PageRenderer && typeof PageRenderer.validate === "function") {
    const validationResult = PageRenderer.validate(currentState, page);

    // If validation fails, call the error callback and don't proceed
    if (!validationResult.isValid) {
      if (onValidationError) {
        onValidationError(validationResult.errors || []);
      }
      return null;
    }
  }

  // Validation passed, commit the state
  return {
    type: VALIDATE_CURRENT_PAGE,
    payload: {
      pageName,
      validatedState: currentState,
    },
  };
};

/**
 * Set state for a specific page
 * @param {string} pageName - Page name
 * @param {Object} pageState - Page state object
 * @returns {Object} Redux action
 */
export const setPageState = (pageName, pageState) => {
  return {
    type: SET_PAGE_STATE,
    payload: {
      pageName,
      pageState,
    },
  };
};

/**
 * Clear the _current state
 * @returns {Object} Redux action
 */
export const clearCurrentState = () => {
  return {
    type: UPDATE_CURRENT_STATE,
    payload: {
      currentState: {},
    },
  };
};
