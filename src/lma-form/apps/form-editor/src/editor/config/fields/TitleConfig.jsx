import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";

const headingLevels = ["h1", "h2", "h3", "h4", "h5", "h6"];

export function TitleConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, text: e.target.value },
    });
  };

  const handleLevelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, level: e.target.value },
    });
  };

  return (
    <div className="config-field-title">
      <h3>
        <Icon name="title" /> Configuració del títol
      </h3>
      <label>
        Text
        <input
          type="text"
          value={field.config?.text || ""}
          onChange={handleTextChange}
          placeholder="Títol"
        />
      </label>
      <label>
        Tipus
        <select
          value={field.config?.level || "h2"}
          onChange={handleLevelChange}
        >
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
