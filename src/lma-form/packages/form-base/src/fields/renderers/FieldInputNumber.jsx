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
    // badInput is true when the user typed something that can't form a valid number (e.g. letters).
    // Skipping the update makes React re-render the input back to the last valid stateValue.
    if (onChange && !e.target.validity.badInput) {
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
