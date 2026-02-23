import { useFormFields } from "../hooks/fields";

const headingLevels = ["h1", "h2", "h3", "h4", "h5", "h6"];

export function TitleConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, { ...field, text: e.target.value });
  };

  const handleLevelChange = (e) => {
    exchangeField(fieldIndex, { ...field, level: e.target.value });
  };

  return (
    <div className="config-field-title">
      <h3>Configuració del títol</h3>
      <label>
        Text
        <input
          type="text"
          value={field.text || ""}
          onChange={handleTextChange}
          placeholder="Títol"
        />
      </label>
      <label>
        Tipus
        <select value={field.level || "h2"} onChange={handleLevelChange}>
          {headingLevels.map((level) => (
            <option key={level} value={level}>
              {level.toUpperCase()}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
