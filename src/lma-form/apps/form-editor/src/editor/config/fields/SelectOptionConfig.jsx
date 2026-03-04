import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { RAW } from "../../constants/textModes";

export function SelectOptionConfig({ option, onChange }) {
  const label = option.label || { text: "", mode: RAW };
  const value = option.value || "";

  const handleLabelChange = (e) => {
    onChange({
      ...option,
      label: { ...label, text: e.target.value },
    });
  };

  const handleModeChange = (newMode) => {
    onChange({
      ...option,
      label: { ...label, mode: newMode },
    });
  };

  const handleValueChange = (e) => {
    onChange({
      ...option,
      value: e.target.value,
    });
  };

  return (
    <div>
      <SimpleText
        label="Valor"
        value={value}
        placeholder="Valor de l'opció"
        onChange={handleValueChange}
      />
      <Text
        label="Etiqueta"
        text={label.text || ""}
        placeholder="Etiqueta de l'opció"
        handleTextChange={handleLabelChange}
        mode={label.mode}
        onModeChange={handleModeChange}
      />
    </div>
  );
}
