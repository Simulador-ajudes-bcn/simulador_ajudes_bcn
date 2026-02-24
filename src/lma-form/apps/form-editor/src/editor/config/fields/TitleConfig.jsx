import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";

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
      <TextComponent
        label="Text"
        text={field.config?.text || ""}
        placeholder="Títol"
        handleTextChange={handleTextChange}
      />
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
