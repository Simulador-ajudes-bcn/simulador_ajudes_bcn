import { useCallback, useMemo } from "react";
import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";
import { evaluateOptionConditions } from "../../utils/evaluateConditions";

export function FieldButtonSelector({ field, onEditor = false }) {
  const items = field.items || [];
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const value = field._stateValue;
  const onChange = field._stateOnChange;
  const pageState = field._pageState || {};

  // Filter items based on conditions
  const visibleItems = useMemo(() => {
    if (onEditor) {
      return items;
    }
    return items.filter((item) => {
      return evaluateOptionConditions(item.conditions, pageState);
    });
  }, [items, pageState, onEditor]);

  const handleClick = useCallback(
    (itemValue) => {
      if (onChange) {
        onChange(itemValue);
      }
    },
    [onChange],
  );

  return (
    <>
      <div className={onEditor ? "" : "button-selector"}>
        <fieldset>
          <legend>
            <RenderedText
              text={field.label?.text}
              mode={field.label?.mode}
              fallback="Etiqueta"
            />
          </legend>
          <div className="button-selector-options">
            {visibleItems.map((item, index) => (
              <div key={index} className="button-option">
                <input
                  type="radio"
                  id={`${field.name}-${index}`}
                  name={field.name}
                  value={item.value}
                  {...(hasState
                    ? { checked: value === item.value, onChange: () => {} }
                    : {})}
                  {...fieldProps}
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className={`button-option-btn${hasState && value === item.value ? " active" : ""}`}
                  onClick={() => handleClick(item.value)}
                  onMouseDown={(e) => e.preventDefault()}
                  aria-pressed={hasState ? value === item.value : undefined}
                >
                  <RenderedText
                    text={item.label?.text}
                    mode={item.label?.mode}
                    fallback={item.value}
                  />
                </button>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
