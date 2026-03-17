import { RAW } from "../../constants";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";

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

  const handlePairsChange = (newPairs) => {
    onChange({
      ...option,
      customPairs: newPairs,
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
      <h4>Configuració de paràmetres</h4>
      <InputPairs
        label="Parells personalitzats"
        value={option.customPairs || []}
        onChange={handlePairsChange}
      />
    </div>
  );
}
