import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { Text } from "../../components/Text";
import { RAW, I18N } from "../../constants/textModes";

export function InputNumberConfig({ field, fieldIndex }) {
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
    <div className="config-field-input-number">
      <h3>
        <Icon name="inputnumber" /> Configuració del camp de número
      </h3>
      <Text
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
