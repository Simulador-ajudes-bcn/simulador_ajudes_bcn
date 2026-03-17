import { Icon } from "../../components/Icon";
import { RAW, I18N } from "../../constants";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";

export function InputNumberConfig({ field, fieldIndex, onFieldChange }) {
  const label = field.label || { text: "", mode: RAW };
  const name = field.name || "";

  const handleLabelChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      label: { ...label, text: e.target.value },
      config: field.config || [],
    });
  };

  const handleModeChange = (newMode) => {
    onFieldChange(fieldIndex, {
      ...field,
      label: { ...label, mode: newMode },
      config: field.config || [],
    });
  };

  const handleNameChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      name: e.target.value,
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
    <div className="config-field-input-number">
      <h3>
        <Icon name="inputnumber" /> Configuració del camp de número
      </h3>
      <SimpleText
        label="Nom"
        value={name}
        placeholder="Nom del camp"
        onChange={handleNameChange}
      />
      <Text
        label="Etiqueta"
        text={label.text || ""}
        placeholder="Etiqueta"
        handleTextChange={handleLabelChange}
        mode={label.mode}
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
