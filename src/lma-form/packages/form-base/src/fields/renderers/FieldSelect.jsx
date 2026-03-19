import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldSelect({ field, oneditor = false }) {
  const items = field.items || [];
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
        <select name={field.name} {...fieldProps}>
          {items.map((item, index) => (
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
      {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
    </>
  );
}
