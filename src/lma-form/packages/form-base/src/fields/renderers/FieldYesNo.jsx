export function FieldYesNo({ field, oneditor = false }) {
  const label = field.label?.text;
  const yesText = field.yesText?.text || "Sí";
  const noText = field.noText?.text || "No";
  const hasHelp = field.config?.some((el) => el.type === "help");

  return (
    <div>
      <label>
        {label || "Etiqueta"}
        {hasHelp && !oneditor && <span className="field-help-icon">?</span>}
      </label>
      <div className="yesno-buttons">
        <button type="button" className="yesno-button yes">
          {yesText}
        </button>
        <button type="button" className="yesno-button no">
          {noText}
        </button>
      </div>
    </div>
  );
}
