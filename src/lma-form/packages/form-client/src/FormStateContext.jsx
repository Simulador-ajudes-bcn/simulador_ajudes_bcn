import { createContext, useContext, useState, useCallback } from "react";

/**
 * FormStateContext - Context for managing form state across pages and fields
 *
 * State structure: { pageIndex: { fieldName: value } }
 */
const FormStateContext = createContext(null);

/**
 * FormStateProvider - Provider component for form state management
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 * @param {Object} [props.initialState={}] - Initial form state
 *
 * @example
 * <FormStateProvider initialState={{ 0: { name: "John" } }}>
 *   <FormClient config={config} />
 * </FormStateProvider>
 */
export function FormStateProvider({ children, initialState = {} }) {
  const [formState, setFormState] = useState(initialState);

  /**
   * Set value for a specific field on a specific page
   * @param {number} pageIndex - Page index
   * @param {string} fieldName - Field name
   * @param {any} value - Field value
   */
  const setFieldValue = useCallback((pageIndex, fieldName, value) => {
    setFormState((prev) => ({
      ...prev,
      [pageIndex]: {
        ...(prev[pageIndex] || {}),
        [fieldName]: value,
      },
    }));
  }, []);

  /**
   * Get value for a specific field on a specific page
   * @param {number} pageIndex - Page index
   * @param {string} fieldName - Field name
   * @returns {any} Field value
   */
  const getFieldValue = useCallback(
    (pageIndex, fieldName) => {
      return formState[pageIndex]?.[fieldName];
    },
    [formState],
  );

  /**
   * Get all values for a specific page
   * @param {number} pageIndex - Page index
   * @returns {Object} All field values for the page
   */
  const getPageValues = useCallback(
    (pageIndex) => {
      return formState[pageIndex] || {};
    },
    [formState],
  );

  /**
   * Get all form values across all pages
   * @returns {Object} Complete form state
   */
  const getAllValues = useCallback(() => {
    return formState;
  }, [formState]);

  /**
   * Reset form state to initial or empty state
   * @param {Object} [newState={}] - New state to set
   */
  const resetFormState = useCallback((newState = {}) => {
    setFormState(newState);
  }, []);

  const value = {
    formState,
    setFieldValue,
    getFieldValue,
    getPageValues,
    getAllValues,
    resetFormState,
  };

  return (
    <FormStateContext.Provider value={value}>
      {children}
    </FormStateContext.Provider>
  );
}

/**
 * Hook to access form state context
 * @returns {Object} Form state context value
 * @throws {Error} If used outside FormStateProvider
 */
export function useFormState() {
  const context = useContext(FormStateContext);
  if (!context) {
    throw new Error("useFormState must be used within a FormStateProvider");
  }
  return context;
}

/**
 * Hook for field components to manage their state
 * @param {number} pageIndex - Page index
 * @param {string} fieldName - Field name
 * @returns {[any, Function]} Tuple of [value, setValue]
 *
 * @example
 * function MyField({ field, pageIndex }) {
 *   const [value, setValue] = useFieldState(pageIndex, field.name);
 *   return <input value={value || ""} onChange={(e) => setValue(e.target.value)} />;
 * }
 */
export function useFieldState(pageIndex, fieldName) {
  const { getFieldValue, setFieldValue } = useFormState();

  const value = getFieldValue(pageIndex, fieldName);

  const setValue = useCallback(
    (newValue) => {
      setFieldValue(pageIndex, fieldName, newValue);
    },
    [setFieldValue, pageIndex, fieldName],
  );

  return [value, setValue];
}
