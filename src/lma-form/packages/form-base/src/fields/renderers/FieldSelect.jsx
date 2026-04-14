import { useCallback, useMemo } from "react";
import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";
import { evaluateOptionConditions } from "../../utils/evaluateConditions";

export function FieldSelect({ field, onEditor = false }) {
  const items = field.items || [];
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const value = field._stateValue ?? "";
  const onChange = field._stateOnChange;
  const pageState = field._pageState || {};

  // Filter items based on conditions
  const visibleItems = useMemo(() => {
    // In editor mode, show all items
    if (onEditor) {
      return items;
    }

    // Filter items based on their conditions
    return items.filter((item) => {
      return evaluateOptionConditions(item.conditions, pageState);
    });
  }, [items, pageState, onEditor]);

  const handleChange = useCallback(
    (e) => {
      if (onChange) {
        onChange(e.target.value);
      }
    },
    [onChange],
  );

  return (
    <>
      <div>
        <label>
          <RenderedText
            text={field.label?.text}
            mode={field.label?.mode}
            fallback="Etiqueta"
          />
        </label>
        <select
          name={field.name}
          {...(hasState ? { value, onChange: handleChange } : {})}
          {...fieldProps}
        >
          {visibleItems.map((item, index) => (
            <option key={index} value={item.value}>
              <RenderedText
                text={item.label?.text}
                mode={item.label?.mode}
                fallback={item.value}
              />
            </option>
          ))}
        </select>
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
