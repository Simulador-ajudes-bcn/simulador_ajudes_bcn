export function FieldSelect({ field }) {
  const label = field.label?.text;
  return (
    <div>
      <label>{label || "Etiqueta"}</label>
      <select>
        <option value="">Selecciona una opció</option>
      </select>
    </div>
  );
}
