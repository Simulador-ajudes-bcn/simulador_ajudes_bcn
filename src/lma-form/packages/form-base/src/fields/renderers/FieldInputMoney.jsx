import { RenderedText } from "../../components/RenderedText";
import { Icon } from "../../components/Icon";

export function FieldInputMoney({ field, oneditor = false }) {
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
      <div className="input-money-wrapper">
        <Icon name="euro" />
        <input type="number" placeholder="Quantitat en euros" step="0.01" />
      </div>
    </div>
  );
}
