import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";
import { RAW, I18N } from "../../constants/textModes";

export function InputTextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const label = field.label || { text: "", mode: RAW };

  const handleLabelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      label: { ...label, text: e.target.value },
      config: [],
    });
  };

  const handleModeChange = (newMode) => {
    exchangeField(fieldIndex, {
      ...field,
      label: { ...label, mode: newMode },
      config: [],
    });
  };

  return (
    <div className="config-field-input-text">
      <h3>
        <Icon name="input" /> Configuració del camp de text
      </h3>
      <TextComponent
        label="Etiqueta"
        text={label.text || ""}
        placeholder="Etiqueta"
        handleTextChange={handleLabelChange}
        mode={label.mode}
        onModeChange={handleModeChange}
      />
    </div>
  );
}
