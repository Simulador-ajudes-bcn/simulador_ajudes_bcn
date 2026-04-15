import { useMemo, useEffect } from "react";
import { getFieldRenderer } from "form-base";
import { useFieldState, useFormState } from "./FormStateContext";
import { evaluateFieldConditions } from "./evaluateConditions";

/**
 * FieldWithState - Wraps field renderers with state management
 * Provides state management to any field renderer that has a `name` property.
 */
function FieldWithState({
  Renderer,
  field,
  pageIndex,
  pageState,
  onEditor = false,
  ...props
}) {
  const shouldUseState = field.name && !onEditor && pageIndex !== undefined;

  const hookPageIndex = shouldUseState ? pageIndex : 0;
  const hookFieldName = shouldUseState ? field.name : "__no_state__";
  const [value, setValue] = useFieldState(hookPageIndex, hookFieldName);

  if (!shouldUseState) {
    return (
      <Renderer
        field={field}
        onEditor={onEditor}
        pageIndex={pageIndex}
        {...props}
      />
    );
  }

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
      pageIndex={pageIndex}
      {...props}
    />
  );
}

/**
 * StandardPageClient - Default page renderer for standard pages
 * Renders all fields in a page with state management and conditional logic.
 */
export function StandardPageClient({ page, pageIndex }) {
  const pageClasses = `form-page${page.css_classes ? ` ${page.css_classes}` : ""}`;
  const { getPageValues, setFieldValue } = useFormState();
  const pageState = getPageValues(pageIndex);

  // Clear values for hidden fields
  useEffect(() => {
    page.fields?.forEach((field) => {
      // Only process fields with names (fields that can have state)
      if (!field.name) return;

      const shouldShow = evaluateFieldConditions(field.config, pageState);
      const currentValue = pageState[field.name];

      // If field should not show but has a value, clear it
      if (!shouldShow && currentValue !== undefined) {
        setFieldValue(pageIndex, field.name, undefined);
      }
    });
  }, [page.fields, pageIndex, pageState, setFieldValue]);

  return (
    <div className={pageClasses}>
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

        const fieldClasses = `form-field field-${field.type}${field.name ? ` field-${field.name}` : ""}${field.css_classes ? ` ${field.css_classes}` : ""}`;
        const key = field.name || `field-${fieldIndex}`;

        return (
          <div key={key} className={fieldClasses}>
            <FieldWithState
              Renderer={Renderer}
              field={field}
              pageIndex={pageIndex}
              pageState={pageState}
            />
          </div>
        );
      })}
    </div>
  );
}
