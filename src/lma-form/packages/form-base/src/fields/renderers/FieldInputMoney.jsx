import { useState, useEffect } from "react";
import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldInputMoney({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const stateValue = field._stateValue ?? null;
  const onChange = field._stateOnChange;

  // Track focus state for formatting
  const [isFocused, setIsFocused] = useState(false);
  // Local state for the input value while typing (raw string)
  const [currentInputValue, setCurrentInputValue] = useState("");

  // Sync local value when state value changes from outside
  useEffect(() => {
    if (stateValue !== null && stateValue !== undefined) {
      setCurrentInputValue(String(stateValue).replace(".", ","));
    } else {
      setCurrentInputValue("");
    }
  }, [stateValue]);

  /**
   * Format value for display (Spanish format with thousands separators)
   * Only format when field is not focused
   */
  const formatValue = (value) => {
    if (!isFocused) {
      if (value === undefined || value === null || value === "") return "";
      const numValue = typeof value === "string" ? parseFloat(value) : value;
      if (isNaN(numValue)) return "";
      return new Intl.NumberFormat("es-ES", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(numValue);
    }
    return currentInputValue;
  };

  /**
   * Normalize input value:
   * - Only allow numbers and commas
   * - Only one comma allowed (keep the last one)
   * - Remove trailing comma for parsing
   * - Convert comma to dot for storage
   */
  const normalizeDecimal = (value) => {
    if (!value) return null;

    // Remove all characters except numbers and commas
    let fixedSeparator = value.replace(/[^0-9,]/g, "");
    let commaCount = (fixedSeparator.match(/,/g) || []).length;

    // If more than one comma, remove all but the last one
    while (commaCount > 1) {
      let commaIndex = fixedSeparator.indexOf(",");
      fixedSeparator =
        fixedSeparator.slice(0, commaIndex) + fixedSeparator.slice(commaIndex + 1);
      commaCount = (fixedSeparator.match(/,/g) || []).length;
    }

    // If the only character is a comma, remove it
    if (fixedSeparator === ",") fixedSeparator = "";

    // Split value for visualization vs parsing
    // Keep trailing comma visible for user, but don't parse it
    let valueToParse = fixedSeparator;
    if (fixedSeparator.endsWith(",")) {
      valueToParse = fixedSeparator.slice(0, -1);
    }

    // Convert comma to dot for parsing
    valueToParse = valueToParse.replace(",", ".");
    const parsed = parseFloat(valueToParse);
    const realValue = isNaN(parsed) ? null : parsed.toFixed(2);

    return realValue;
  };

  const handleChange = (e) => {
    // Only update local input value, don't call onChange yet
    const value = e.target.value;

    // Remove all characters except numbers and commas
    let fixedSeparator = value.replace(/[^0-9,]/g, "");
    let commaCount = (fixedSeparator.match(/,/g) || []).length;

    // If more than one comma, remove all but the last one
    while (commaCount > 1) {
      let commaIndex = fixedSeparator.indexOf(",");
      fixedSeparator =
        fixedSeparator.slice(0, commaIndex) + fixedSeparator.slice(commaIndex + 1);
      commaCount = (fixedSeparator.match(/,/g) || []).length;
    }

    // If the only character is a comma, remove it
    if (fixedSeparator === ",") fixedSeparator = "";

    setCurrentInputValue(fixedSeparator);
  };

  const handleFocus = () => {
    setIsFocused(true);
    // When focusing, show the raw value with comma
    if (stateValue !== null && stateValue !== undefined) {
      setCurrentInputValue(String(stateValue).replace(".", ","));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);

    // On blur, normalize and save the value
    const normalized = normalizeDecimal(currentInputValue);
    if (onChange) {
      onChange(normalized);
    }
  };

  // Show currentInputValue when focused, formatted value when not focused
  const displayValue = isFocused ? currentInputValue : formatValue(stateValue);

  return (
    <>
      <div className="money-input-wrapper">
        <label>
          <RenderedText
            text={field.label?.text}
            mode={field.label?.mode}
            fallback="Etiqueta"
          />
        </label>
        <div className="money-input-container">
          <input
            type="text"
            placeholder="0,00"
            name={field.name}
            {...(hasState
              ? {
                  value: displayValue,
                  onChange: handleChange,
                  onFocus: handleFocus,
                  onBlur: handleBlur,
                }
              : {})}
            {...fieldProps}
          />
          <span className="money-input-currency">€</span>
        </div>
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
