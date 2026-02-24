import { useFormFields } from "../../hooks/fields";

export function TextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, text: e.target.value },
    });
  };

  return (
    <div className="config-field-text">
      <h3>Configuració del text</h3>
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
