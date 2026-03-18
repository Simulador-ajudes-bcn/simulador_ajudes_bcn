import { RenderedText } from "../../components/RenderedText";

export function FieldSelect({ field, oneditor = false }) {
  const items = field.items || [];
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
      <select>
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
  );
}
