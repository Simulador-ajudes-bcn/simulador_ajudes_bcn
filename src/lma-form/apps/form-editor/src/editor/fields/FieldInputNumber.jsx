export function FieldInputNumber({ field }) {
  const label = field.label?.text;
  return (
    <div>
      <label>{label || "Etiqueta"}</label>
      <input type="number" placeholder="Camp de número" />
    </div>
  );
}
