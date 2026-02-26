export function FieldInputText({ field }) {
  const label = field.label || "Etiqueta";
  return (
    <div>
      <label>{label}</label>
      <input type="text" placeholder="Camp de text" />
    </div>
  );
}
