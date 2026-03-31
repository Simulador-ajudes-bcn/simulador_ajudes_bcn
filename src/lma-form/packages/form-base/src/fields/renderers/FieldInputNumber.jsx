import { RenderedText } from "../../components/RenderedText";
import { HelpIconRenderer } from "../../components/HelpIconRenderer";
import { getFieldProps } from "../fieldUtils";

export function FieldInputNumber({ field, onEditor = false }) {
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
        <input
          type="number"
          placeholder="Camp de número"
          name={field.name}
          {...fieldProps}
        />
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
