import { RenderedText } from "../../components/RenderedText";

export function FieldInputNumber({ field, oneditor = false }) {
  const hasHelp = field.config?.some((el) => el.type === "help");

  return (
    <div>
      <label>
        <RenderedText
          text={field.label?.text}
          mode={field.label?.mode}
          fallback="Etiqueta"
        />
        {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
      </label>
      <input type="number" placeholder="Camp de número" />
    </div>
  );
}
