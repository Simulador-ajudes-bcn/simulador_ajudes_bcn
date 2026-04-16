import { useMemo, useEffect } from "react";
import { getFieldRenderer } from "form-base";
import { useFieldState, useFormState } from "./FormStateContext";
import { evaluateFieldConditions } from "./evaluateConditions";

/**
 * FieldWithState - Wraps field renderers with state management
 * Provides state management to any field renderer that has a `name` property.
 * Uses _current for state management instead of pageName.
 */
function FieldWithState({
  Renderer,
  field,
  pageName,
  pageState,
  onEditor = false,
  ...props
}) {
  const { getCurrentFieldValue, setCurrentFieldValue } = useFormState();
  const shouldUseState = field.name && !onEditor;

  if (!shouldUseState) {
    return (
      <Renderer
        field={field}
        onEditor={onEditor}
        pageName={pageName}
        {...props}
      />
    );
  }

  // Get value from _current instead of pageName
  const value = getCurrentFieldValue(field.name);
  const setValue = (newValue) => setCurrentFieldValue(field.name, newValue);

  const enhancedField = useMemo(
    () => ({
      ...field,
      _stateValue: value,
      _stateOnChange: setValue,
      _pageState: pageState,
    }),
    [field, value, setValue, pageState],
  );

  return (
    <Renderer
      field={enhancedField}
      onEditor={onEditor}
      pageName={pageName}
      {...props}
    />
  );
}

/**
 * StandardPageClient - Default page renderer for standard pages
 * Renders all fields in a page with state management and conditional logic.
 * Uses _current for page state instead of pageName.
 *
 * @param {Object} page - Page configuration
 * @param {number} pageIndex - Index of the page
 * @param {React.ReactNode} previous_children - Children to render before the fields
 * @param {React.ReactNode} after_children - Children to render after the fields
 */
export function StandardPageClient({ page, pageIndex, previous_children, after_children }) {
  // Support legacy pages and get page name
  const pageName = page.name || `page-${pageIndex}`;
  const pageClasses = `form-page${page.css_classes ? ` ${page.css_classes}` : ""}`;
  const { getCurrentPageValues, setCurrentFieldValue, getCurrentErrors } = useFormState();
  const pageState = getCurrentPageValues();
  const errors = getCurrentErrors();

  // Clear values for hidden fields
  useEffect(() => {
    page.fields?.forEach((field) => {
      // Only process fields with names (fields that can have state)
      if (!field.name) return;

      const shouldShow = evaluateFieldConditions(field.config, pageState);
      const currentValue = pageState[field.name];

      // If field should not show but has a value, clear it
      if (!shouldShow && currentValue !== undefined) {
        setCurrentFieldValue(field.name, undefined);
      }
    });
  }, [page.fields, pageState, setCurrentFieldValue]);

  return (
    <div className={pageClasses}>
      {previous_children}

      {page.fields?.map((field, fieldIndex) => {
        const Renderer = getFieldRenderer(field.type);
        if (!Renderer) {
          console.warn(
            "[StandardPageClient] No renderer found for field type:",
            field.type,
          );
          return null;
        }

        // Evaluate field conditions
        const shouldShow = evaluateFieldConditions(field.config, pageState);

        // Don't render if conditions are not met
        if (!shouldShow) {
          return null;
        }

        // Check if this field has a validation error
        const fieldError = field.name ? errors.find(err => err.name === field.name) : null;
        const hasError = !!fieldError;

        const fieldClasses = `form-field field-${field.type}${field.name ? ` field-${field.name}` : ""}${field.css_classes ? ` ${field.css_classes}` : ""}${hasError ? " validation-error" : ""}`;
        const key = field.name || `field-${fieldIndex}`;

        return (
          <div key={key} className={fieldClasses}>
            <FieldWithState
              Renderer={Renderer}
              field={field}
              pageName={pageName}
              pageState={pageState}
            />
            {hasError && (
              <div className="field-error-message">{fieldError.message}</div>
            )}
          </div>
        );
      })}

      {after_children}
    </div>
  );
}
