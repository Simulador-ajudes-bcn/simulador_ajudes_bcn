import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldSelect({ field, onEditor = false }) {
  const items = field.items || [];
  const helpConfig = field.config?.find((el) => el.type === "help");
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
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
