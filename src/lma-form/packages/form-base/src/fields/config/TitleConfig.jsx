import { Icon } from "../../components/Icon";
import { RAW, I18N } from "../../constants";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";

const headingLevels = ["h1", "h2", "h3", "h4", "h5", "h6"];

export function TitleConfig({ field, fieldIndex, onFieldChange }) {
  const text = field.text || { text: "", mode: RAW };

  const handleTextChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      text: { ...text, text: e.target.value },
      config: field.config || [],
    });
  };

  const handleModeChange = (newMode) => {
    onFieldChange(fieldIndex, {
      ...field,
      text: { ...text, mode: newMode },
      config: field.config || [],
    });
  };

  const handleLevelChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      level: e.target.value,
      config: field.config || [],
    });
  };

  const handleCssClassesChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      css_classes: e.target.value,
      config: field.config || [],
    });
  };

  const handlePairsChange = (newPairs) => {
    onFieldChange(fieldIndex, {
      ...field,
      customPairs: newPairs,
      config: field.config || [],
    });
  };

  return (
    <div className="config-field-title">
      <h3>
        <Icon name="title" /> Configuració del títol
      </h3>
      <Text
        label="Text"
        text={text.text || ""}
        placeholder="Títol"
        handleTextChange={handleTextChange}
        mode={text.mode}
        onModeChange={handleModeChange}
      />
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
      <SimpleText
        label="Classes CSS"
        value={field.css_classes || ""}
        placeholder="Classes CSS separades per espais"
        onChange={handleCssClassesChange}
      />
      <h4>Configuració de paràmetres</h4>
      <InputPairs
        label="Parells personalitzats"
        value={field.customPairs || []}
        onChange={handlePairsChange}
      />
    </div>
  );
}
