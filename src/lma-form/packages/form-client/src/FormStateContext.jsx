import { createContext, useContext, useState, useCallback } from "react";

/**
 * FormStateContext - Context for managing form state across pages and fields
 *
 * State structure: {
 *   pages: {
 *     _current: {
 *       fieldName: value,
 *       _errors: [{ name: "fieldName", message: "error message" }]
 *     },
 *     pageName: { fieldName: value }
 *   },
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
 * <FormStateProvider initialState={{ "page-1": { name: "John" } }} initialI18nContext={["third"]} onFieldChange={({ pageName, fieldName, value, oldValue }) => console.log('Field changed')}>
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
   * @param {string} pageName - Page name (slug)
   * @param {string} fieldName - Field name
   * @param {any} value - Field value
   */
  const setFieldValue = useCallback(
    (pageName, fieldName, value) => {
      // Get old value before updating
      const oldValue = formState.pages[pageName]?.[fieldName];

      // Call onFieldChange hook if provided (outside of setState to avoid double calls)
      if (onFieldChange) {
        onFieldChange({ pageName, fieldName, value, oldValue, formState });
      }

      // Update state
      setFormState((prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          [pageName]: {
            ...(prev.pages[pageName] || {}),
            [fieldName]: value,
          },
        },
      }));
    },
    [onFieldChange, formState],
  );

  /**
   * Get value for a specific field on a specific page
   * @param {string} pageName - Page name (slug)
   * @param {string} fieldName - Field name
   * @returns {any} Field value
   */
  const getFieldValue = useCallback(
    (pageName, fieldName) => {
      return formState.pages[pageName]?.[fieldName];
    },
    [formState],
  );

  /**
   * Get all values for a specific page
   * @param {string} pageName - Page name (slug)
   * @returns {Object} All field values for the page
   */
  const getPageValues = useCallback(
    (pageName) => {
      return formState.pages[pageName] || {};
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
   * Set value for a field in _current (the current page being edited)
   * @param {string} fieldName - Field name
   * @param {any} value - Field value
   */
  const setCurrentFieldValue = useCallback(
    (fieldName, value) => {
      // Get old value before updating
      const oldValue = formState.pages._current?.[fieldName];

      // Call onFieldChange hook if provided
      // If it returns { value: newValue }, use that instead of the original value
      let finalValue = value;
      if (onFieldChange) {
        const result = onFieldChange({ pageName: "_current", fieldName, value, oldValue, formState });
        if (result !== null && result !== undefined && Object.prototype.hasOwnProperty.call(result, "value")) {
          finalValue = result.value;
        }
      }

      // Update _current state
      setFormState((prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          _current: {
            ...(prev.pages._current || {}),
            [fieldName]: finalValue,
          },
        },
      }));
    },
    [onFieldChange, formState],
  );

  /**
   * Get value for a field from _current
   * @param {string} fieldName - Field name
   * @returns {any} Field value
   */
  const getCurrentFieldValue = useCallback(
    (fieldName) => {
      return formState.pages._current?.[fieldName];
    },
    [formState],
  );

  /**
   * Get all values from _current
   * @returns {Object} All field values in _current
   */
  const getCurrentPageValues = useCallback(() => {
    return formState.pages._current || {};
  }, [formState]);

  /**
   * Transfer _current data to a named page
   * @param {string} pageName - Target page name
   */
  const transferCurrentToPage = useCallback((pageName) => {
    setFormState((prev) => {
      const currentData = prev.pages._current || {};
      // Remove _errors before transferring (errors are only for _current)
      const { _errors, ...dataWithoutErrors } = currentData;
      return {
        ...prev,
        pages: {
          ...prev.pages,
          [pageName]: {
            ...(prev.pages[pageName] || {}),
            ...dataWithoutErrors,
          },
          _current: {}, // Clear _current after transfer
        },
      };
    });
  }, []);

  /**
   * Initialize _current from a page's data
   * @param {string} pageName - Source page name
   */
  const initializeCurrentFromPage = useCallback((pageName) => {
    setFormState((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        _current: {
          ...(prev.pages[pageName] || {}),
        },
      },
    }));
  }, []);

  /**
   * Clear _current state
   */
  const clearCurrent = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        _current: {},
      },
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

  /**
   * Set validation errors for the current page
   * @param {Array} errors - Array of error objects { name, message }
   */
  const setCurrentErrors = useCallback((errors) => {
    setFormState((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        _current: {
          ...(prev.pages._current || {}),
          _errors: errors,
        },
      },
    }));
  }, []);

  /**
   * Clear validation errors from _current
   */
  const clearCurrentErrors = useCallback(() => {
    setFormState((prev) => {
      const currentData = prev.pages._current || {};
      const { _errors, ...dataWithoutErrors } = currentData;
      return {
        ...prev,
        pages: {
          ...prev.pages,
          _current: dataWithoutErrors,
        },
      };
    });
  }, []);

  /**
   * Get validation errors for the current page
   * @returns {Array} Array of error objects { name, message }
   */
  const getCurrentErrors = useCallback(() => {
    return formState.pages._current?._errors || [];
  }, [formState]);

  const value = {
    formState,
    setFieldValue,
    getFieldValue,
    getPageValues,
    getAllValues,
    getI18nContext,
    setI18nContext,
    resetFormState,
    // _current state management
    setCurrentFieldValue,
    getCurrentFieldValue,
    getCurrentPageValues,
    transferCurrentToPage,
    initializeCurrentFromPage,
    clearCurrent,
    // Error management
    setCurrentErrors,
    clearCurrentErrors,
    getCurrentErrors,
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
 * @param {string} pageName - Page name (slug)
 * @param {string} fieldName - Field name
 * @returns {[any, Function]} Tuple of [value, setValue]
 *
 * @example
 * function MyField({ field, pageName }) {
 *   const [value, setValue] = useFieldState(pageName, field.name);
 *   return <input value={value || ""} onChange={(e) => setValue(e.target.value)} />;
 * }
 */
export function useFieldState(pageName, fieldName) {
  const { getFieldValue, setFieldValue } = useFormState();

  const value = getFieldValue(pageName, fieldName);

  const setValue = useCallback(
    (newValue) => {
      setFieldValue(pageName, fieldName, newValue);
    },
    [setFieldValue, pageName, fieldName],
  );

  return [value, setValue];
}
