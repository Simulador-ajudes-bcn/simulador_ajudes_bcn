import { RenderedText } from "../../components/RenderedText";

export function FieldYesNo({ field, oneditor = false }) {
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
      <div className="yesno-buttons">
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
  );
}
