export function FieldYesNo({ field }) {
  const label = field.label?.text;
  const yesText = field.yesText?.text || "Sí";
  const noText = field.noText?.text || "No";

  return (
    <div>
      <label>{label || "Etiqueta"}</label>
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
