export function FieldInputText({ field, oneditor = false }) {
  const label = field.label?.text;
  const hasHelp = field.config?.some((el) => el.type === "help");

  return (
    <div>
      <label>
        {label || "Etiqueta"}
        {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
      </label>
      <input type="text" placeholder="Camp de text" />
    </div>
  );
}
