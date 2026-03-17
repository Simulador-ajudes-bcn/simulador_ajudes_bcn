import { Icon } from "../../components/Icon";
import { RAW, I18N } from "../../constants";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";

export function TextConfig({ field, fieldIndex, onFieldChange }) {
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
    <div className="config-field-text">
      <h3>
        <Icon name="text" /> Configuració del text
      </h3>
      <Text
        label="Text"
        text={text.text || ""}
        placeholder="Text"
        handleTextChange={handleTextChange}
        mode={text.mode}
        onModeChange={handleModeChange}
      />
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
