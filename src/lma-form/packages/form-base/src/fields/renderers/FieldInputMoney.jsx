import { useState, useEffect } from "react";
import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldInputMoney({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const stateValue = field._stateValue ?? "";
  const onChange = field._stateOnChange;

  // Local state for the input value while typing
  const [localValue, setLocalValue] = useState(stateValue);

  // Sync local value when state value changes from outside
  useEffect(() => {
    setLocalValue(stateValue);
  }, [stateValue]);

  const handleChange = (e) => {
    setLocalValue(e.target.value);
  };

  const handleBlur = (e) => {
    if (onChange) {
      onChange(e.target.value);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && onChange) {
      onChange(e.target.value);
    }
  };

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
        <input
          type="number"
          placeholder="Quantitat en euros"
          step="0.01"
          name={field.name}
          {...(hasState
            ? {
                value: localValue,
                onChange: handleChange,
                onBlur: handleBlur,
                onKeyDown: handleKeyDown,
              }
            : {})}
          {...fieldProps}
        />
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
