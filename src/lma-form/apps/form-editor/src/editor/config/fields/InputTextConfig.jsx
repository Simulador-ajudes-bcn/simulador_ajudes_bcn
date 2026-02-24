import { useFormFields } from "../../hooks/fields";

export function InputTextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleLabelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, label: e.target.value },
    });
  };

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, text: e.target.value },
    });
  };

  return (
    <div className="config-field-input-text">
      <h3>Configuració del camp de text</h3>
      <label>
        Etiqueta
        <input
          type="text"
          value={field.config?.label || ""}
          onChange={handleLabelChange}
          placeholder="Etiqueta"
        />
      </label>
      <label>
        Text
        <input
          type="text"
          value={field.config?.text || ""}
          onChange={handleTextChange}
          placeholder="Text"
        />
      </label>
    </div>
  );
}
