import { createContext, useContext, useState, useCallback } from "react";

/**
 * FormStateContext - Context for managing form state across pages and fields
 *
 * State structure: {
 *   pages: { pageIndex: { fieldName: value } },
 *   i18nContext: []
 * }
 */
const FormStateContext = createContext(null);

/**
 * FormStateProvider - Provider component for form state management
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components
 * @param {Object} [props.initialState={}] - Initial form state
 * @param {Array} [props.initialI18nContext=[]] - Initial i18n context
 * @param {Function} [props.onFieldChange] - Callback when field value changes
 *
 * @example
 * <FormStateProvider initialState={{ 0: { name: "John" } }} initialI18nContext={["third"]} onFieldChange={({ pageIndex, fieldName, value, oldValue }) => console.log('Field changed')}>
 *   <FormClient config={config} />
 * </FormStateProvider>
 */
export function FormStateProvider({
  children,
  initialState = {},
  initialI18nContext = [],
  onFieldChange,
}) {
  const [formState, setFormState] = useState({
    pages: initialState,
    i18nContext: initialI18nContext,
  });

  /**
   * Set value for a specific field on a specific page
   * @param {number} pageIndex - Page index
   * @param {string} fieldName - Field name
   * @param {any} value - Field value
   */
  const setFieldValue = useCallback(
    (pageIndex, fieldName, value) => {
      // Get old value before updating
      const oldValue = formState.pages[pageIndex]?.[fieldName];

      // Call onFieldChange hook if provided (outside of setState to avoid double calls)
      if (onFieldChange) {
        onFieldChange({ pageIndex, fieldName, value, oldValue, formState });
      }

      // Update state
      setFormState((prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          [pageIndex]: {
            ...(prev.pages[pageIndex] || {}),
            [fieldName]: value,
          },
        },
      }));
    },
    [onFieldChange, formState],
  );

  /**
   * Get value for a specific field on a specific page
   * @param {number} pageIndex - Page index
   * @param {string} fieldName - Field name
   * @returns {any} Field value
   */
  const getFieldValue = useCallback(
    (pageIndex, fieldName) => {
      return formState.pages[pageIndex]?.[fieldName];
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
      return formState.pages[pageIndex] || {};
    },
    [formState],
  );

  /**
   * Get all form values across all pages
   * @returns {Object} Complete form state (pages only, not i18nContext)
   */
  const getAllValues = useCallback(() => {
    return formState.pages;
  }, [formState]);

  /**
   * Get i18nContext
   * @returns {Array} i18n context array
   */
  const getI18nContext = useCallback(() => {
    return formState.i18nContext;
  }, [formState]);

  /**
   * Set i18nContext
   * @param {Array} newContext - New i18n context array
   */
  const setI18nContext = useCallback((newContext) => {
    setFormState((prev) => ({
      ...prev,
      i18nContext: newContext,
    }));
  }, []);

  /**
   * Reset form state to initial or empty state
   * @param {Object} [newState={}] - New state to set
   */
  const resetFormState = useCallback((newState = {}) => {
    setFormState({
      pages: newState,
      i18nContext: [],
    });
  }, []);

  const value = {
    formState,
    setFieldValue,
    getFieldValue,
    getPageValues,
    getAllValues,
    getI18nContext,
    setI18nContext,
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
