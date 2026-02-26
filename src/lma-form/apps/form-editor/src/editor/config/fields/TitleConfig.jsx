import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";
import { RAW, I18N } from "../../constants/textModes";

const headingLevels = ["h1", "h2", "h3", "h4", "h5", "h6"];

export function TitleConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const text = field.text || { text: "", mode: RAW };

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      text: { ...text, text: e.target.value },
      config: { ...field.config },
    });
  };

  const handleModeChange = (newMode) => {
    exchangeField(fieldIndex, {
      ...field,
      text: { ...text, mode: newMode },
      config: { ...field.config },
    });
  };

  const handleLevelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      level: e.target.value,
      config: { ...field.config },
    });
  };

  return (
    <div className="config-field-title">
      <h3>
        <Icon name="title" /> Configuració del títol
      </h3>
      <TextComponent
        label="Text"
        text={text.text || ""}
        placeholder="Títol"
        handleTextChange={handleTextChange}
        mode={text.mode}
        onModeChange={handleModeChange}
      />
      <label>
        Tipus
        <select
          value={field.level || "h2"}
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
