import { useCallback, useMemo, useEffect } from "react";
import { getFieldRenderer } from "form-base";
import { useFormState } from "./FormStateContext";
import { evaluateFieldConditions } from "./evaluateConditions";

/**
 * FieldWithState - Wraps field renderers with state management
 * Provides state management to any field renderer that has a `name` property.
 * Uses _current for state management instead of pageName.
 *
 * IMPORTANT: must be defined outside StandardPageClient so React preserves
 * the component instance across re-renders (defining it inside would create
 * a new type on every render, causing unmount/remount and focus loss).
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

  const value = shouldUseState ? getCurrentFieldValue(field.name) : undefined;
  const setValue = useCallback(
    (newValue) => setCurrentFieldValue(field.name, newValue),
    [setCurrentFieldValue, field.name],
  );

  const enhancedField = useMemo(
    () =>
      shouldUseState
        ? { ...field, _stateValue: value, _stateOnChange: setValue, _pageState: pageState }
        : field,
    [shouldUseState, field, value, setValue, pageState],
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

        // Apply dynamic label/help overrides for ingressos_bruts
        let resolvedField = field;
        if (field.name === "ingressos_bruts") {
          const haFetIrpf = pageState.ha_fet_irpf;
          const teCertificatIrpf = pageState.te_certificat_irpf;

          let labelText;
          let helpIdentifier;
          if (haFetIrpf === true) {
            labelText = "base_imponible_general";
            helpIdentifier = "ingressos_bruts";
          } else if (teCertificatIrpf === true) {
            labelText = "imputables_IRPF";
            helpIdentifier = "ingressos_bruts_certificat";
          } else {
            labelText = "ingressos_bruts";
            helpIdentifier = "ingressos_bruts_no_certificat";
          }

          const updatedConfig = field.config?.map((el) =>
            el.type === "help"
              ? { ...el, props: { ...el.props, title: helpIdentifier, body: `${helpIdentifier}_text_llarg` } }
              : el
          );

          resolvedField = {
            ...field,
            label: { ...field.label, text: labelText },
            config: updatedConfig,
          };
        }

        // Check if this field has a validation error
        const fieldError = resolvedField.name ? errors.find(err => err.name === resolvedField.name) : null;
        const hasError = !!fieldError;

        const fieldClasses = `form-field field-${resolvedField.type}${resolvedField.name ? ` field-${resolvedField.name}` : ""}${resolvedField.css_classes ? ` ${resolvedField.css_classes}` : ""}${hasError ? " validation-error" : ""}`;
        const key = resolvedField.name || `field-${fieldIndex}`;

        return (
          <div key={key} className={fieldClasses}>
            <FieldWithState
              Renderer={Renderer}
              field={resolvedField}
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
