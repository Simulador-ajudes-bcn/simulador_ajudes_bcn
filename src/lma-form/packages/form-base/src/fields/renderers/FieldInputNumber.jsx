import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldInputNumber({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  const hasState = field._stateOnChange !== undefined;
  const stateValue = field._stateValue ?? "";
  const onChange = field._stateOnChange;

  const handleChange = (e) => {
    if (!onChange) return;
    // Strip anything that isn't a digit, minus sign, or decimal separator
    const filtered = e.target.value.replace(/[^0-9.,-]/g, "");
    onChange(filtered);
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
          type="text"
          inputMode="numeric"
          name={field.name}
          {...(hasState
            ? {
                value: stateValue,
                onChange: handleChange,
              }
            : {})}
          {...fieldProps}
        />
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
