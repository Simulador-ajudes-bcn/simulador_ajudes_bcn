import { Icon } from "../../components/Icon";
import { RAW, I18N } from "../../constants";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";

export function YesNoConfig({ field, fieldIndex, onFieldChange }) {
  const label = field.label || { text: "", mode: RAW };
  const name = field.name || "";
  const yesText = field.yesText || { text: "Sí", mode: RAW };
  const noText = field.noText || { text: "No", mode: RAW };

  const handleLabelChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      label: { ...label, text: e.target.value },
      config: field.config || [],
    });
  };

  const handleLabelModeChange = (newMode) => {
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

  const handleYesTextChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      yesText: { ...yesText, text: e.target.value },
      config: field.config || [],
    });
  };

  const handleYesTextModeChange = (newMode) => {
    onFieldChange(fieldIndex, {
      ...field,
      yesText: { ...yesText, mode: newMode },
      config: field.config || [],
    });
  };

  const handleNoTextChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      noText: { ...noText, text: e.target.value },
      config: field.config || [],
    });
  };

  const handleNoTextModeChange = (newMode) => {
    onFieldChange(fieldIndex, {
      ...field,
      noText: { ...noText, mode: newMode },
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
    <div className="config-field-yesno">
      <h3>
        <Icon name="yesno" /> Configuració del camp Sí/No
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
        onModeChange={handleLabelModeChange}
      />
      <Text
        label="Text Sí"
        text={yesText.text || "Sí"}
        placeholder="Text per Sí"
        handleTextChange={handleYesTextChange}
        mode={yesText.mode}
        onModeChange={handleYesTextModeChange}
      />
      <Text
        label="Text No"
        text={noText.text || "No"}
        placeholder="Text per No"
        handleTextChange={handleNoTextChange}
        mode={noText.mode}
        onModeChange={handleNoTextModeChange}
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
