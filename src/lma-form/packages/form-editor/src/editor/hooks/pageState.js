import { useGlobalState } from "../../state/context";
import {
  updateCurrentState,
  validateAndCommitPage,
  setPageState,
  clearCurrentState,
} from "../actions/pageState";

/**
 * Hook to manage page state in the editor
 * @returns {Object} Page state management functions
 */
export const usePageState = () => {
  const { dispatch, state } = useGlobalState();
  const pageStates = state.form?.pageStates || {};
  const currentState = pageStates._current || {};

  /**
   * Update a field value in the _current state
   * @param {string} fieldName - Field name
   * @param {any} value - Field value
   */
  const updateFieldValue = (fieldName, value) => {
    dispatch(updateCurrentState(fieldName, value, currentState));
  };

  /**
   * Get the current editing state (_current)
   * @returns {Object} Current state object
   */
  const getCurrentState = () => {
    return currentState;
  };

  /**
   * Get state for a specific page
   * @param {string} pageName - Page name (slug)
   * @returns {Object} Page state object
   */
  const getPageState = (pageName) => {
    return pageStates[pageName] || {};
  };

  /**
   * Validate and commit the current page state
   * @param {Object} page - Page object
   * @param {Function} onValidationError - Callback if validation fails
   * @returns {boolean} True if validation passed
   */
  const validatePage = (page, onValidationError) => {
    const action = validateAndCommitPage(page, currentState, onValidationError);
    if (action) {
      dispatch(action);
      return true;
    }
    return false;
  };

  /**
   * Set state for a specific page
   * @param {string} pageName - Page name
   * @param {Object} pageState - Page state object
   */
  const setPageStateData = (pageName, pageState) => {
    dispatch(setPageState(pageName, pageState));
  };

  /**
   * Clear the _current state
   */
  const clearCurrent = () => {
    dispatch(clearCurrentState());
  };

  return {
    currentState,
    updateFieldValue,
    getCurrentState,
    getPageState,
    validatePage,
    setPageState: setPageStateData,
    clearCurrentState: clearCurrent,
    allPageStates: pageStates,
  };
};
