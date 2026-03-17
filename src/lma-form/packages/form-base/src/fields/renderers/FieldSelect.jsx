export function FieldSelect({ field, oneditor = false }) {
  const label = field.label?.text;
  const items = field.items || [];
  const hasHelp = field.config?.some((el) => el.type === "help");

  return (
    <div>
      <label>
        {label || "Etiqueta"}
        {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
      </label>
      <select>
        {items.map((item, index) => (
          <option key={index} value={item.value}>
            {item.label?.text || item.value}
          </option>
        ))}
      </select>
    </div>
  );
}
