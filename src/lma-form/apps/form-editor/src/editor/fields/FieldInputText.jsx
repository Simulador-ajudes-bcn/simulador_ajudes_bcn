export function FieldInputText({ field }) {
  const label = field.label?.text;
  return (
    <div>
      <label>{label || "Etiqueta"}</label>
      <input type="text" placeholder="Camp de text" />
    </div>
  );
}
