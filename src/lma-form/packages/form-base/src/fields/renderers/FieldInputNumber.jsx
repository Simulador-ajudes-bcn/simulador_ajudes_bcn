import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldInputNumber({ field, oneditor = false }) {
  const hasHelp = field.config?.some((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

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
        <input type="number" placeholder="Camp de número" name={field.name} {...fieldProps} />
      </div>
      {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
    </>
  );
}
