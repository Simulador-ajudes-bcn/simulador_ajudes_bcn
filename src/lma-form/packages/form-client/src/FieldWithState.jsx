import { useMemo } from "react";
import { useFieldState } from "./FormStateContext";

/**
 * FieldWithState - Higher-order component that wraps field renderers with state management
 *
 * This wrapper provides state management to any field renderer that has a `name` property.
 * It intercepts the field's value and onChange to manage state automatically.
 *
 * @param {Object} props
 * @param {React.Component} props.Renderer - The field renderer component
 * @param {Object} props.field - Field configuration
 * @param {number} props.pageIndex - Page index for state management
 * @param {boolean} [props.onEditor=false] - Whether rendering in editor mode
 *
 * @example
 * <FieldWithState Renderer={FieldInputText} field={field} pageIndex={0} />
 */
export function FieldWithState({
  Renderer,
  field,
  pageIndex,
  onEditor = false,
  ...props
}) {
  // Only use state if field has a name and we're not in editor mode
  const shouldUseState = field.name && !onEditor && pageIndex !== undefined;

  // IMPORTANT: Always call hooks unconditionally (React Rules of Hooks)
  // Call hook with fallback values when field doesn't need state
  const hookPageIndex = shouldUseState ? pageIndex : 0;
  const hookFieldName = shouldUseState ? field.name : "__no_state__";
  const [value, setValue] = useFieldState(hookPageIndex, hookFieldName);

  if (!shouldUseState) {
    // Pass through without state management
    return (
      <Renderer
        field={field}
        onEditor={onEditor}
        pageIndex={pageIndex}
        {...props}
      />
    );
  }

  // Create enhanced field with value and onChange
  // Memoize to prevent unnecessary re-renders that cause focus loss
  const enhancedField = useMemo(
    () => ({
      ...field,
      _stateValue: value,
      _stateOnChange: setValue,
    }),
    [field, value, setValue],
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
