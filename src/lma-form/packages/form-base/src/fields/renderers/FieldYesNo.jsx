import { useCallback } from "react";
import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldYesNo({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);
  const { className: cssClasses, ...otherProps } = fieldProps;

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const value = field._stateValue;
  const onChange = field._stateOnChange;

  const handleYes = useCallback(() => {
    if (onChange) {
      onChange(true);
    }
  }, [onChange]);

  const handleNo = useCallback(() => {
    if (onChange) {
      onChange(false);
    }
  }, [onChange]);

  // Calculate active classes
  const yesActiveClass = hasState && value === true ? " active" : "";
  const noActiveClass = hasState && value === false ? " active" : "";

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
        <div
          className={`yesno-buttons${cssClasses ? ` ${cssClasses}` : ""}`}
          data-field-name={field.name}
          {...otherProps}
        >
          <button
            type="button"
            className={`yesno-button yes${yesActiveClass}`}
            onClick={hasState ? handleYes : undefined}
            onMouseDown={(e) => e.preventDefault()}
          >
            <RenderedText
              text={field.yesText?.text}
              mode={field.yesText?.mode}
              fallback="Sí"
            />
          </button>
          <button
            type="button"
            className={`yesno-button no${noActiveClass}`}
            onClick={hasState ? handleNo : undefined}
            onMouseDown={(e) => e.preventDefault()}
          >
            <RenderedText
              text={field.noText?.text}
              mode={field.noText?.mode}
              fallback="No"
            />
          </button>
        </div>
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
