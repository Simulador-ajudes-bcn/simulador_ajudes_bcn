import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldYesNo({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);
  const { className: cssClasses, ...otherProps } = fieldProps;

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
          <button type="button" className="yesno-button yes">
            <RenderedText
              text={field.yesText?.text}
              mode={field.yesText?.mode}
              fallback="Sí"
            />
          </button>
          <button type="button" className="yesno-button no">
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
