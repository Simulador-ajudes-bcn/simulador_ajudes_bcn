import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldInputMoney({ field, oneditor = false }) {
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
        <input type="number" placeholder="Quantitat en euros" step="0.01" name={field.name} {...fieldProps} />
      </div>
      {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
    </>
  );
}
