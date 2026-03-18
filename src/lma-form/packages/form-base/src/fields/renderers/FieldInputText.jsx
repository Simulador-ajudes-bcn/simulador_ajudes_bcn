import { RenderedText } from "../../components/RenderedText";

export function FieldInputText({ field, oneditor = false }) {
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
      <input type="text" placeholder="Camp de text" />
    </div>
  );
}
