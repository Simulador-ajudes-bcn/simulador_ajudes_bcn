export function FieldSelect({ field }) {
  const label = field.label?.text;
  const items = field.items || [];

  return (
    <div>
      <label>{label || "Etiqueta"}</label>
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
