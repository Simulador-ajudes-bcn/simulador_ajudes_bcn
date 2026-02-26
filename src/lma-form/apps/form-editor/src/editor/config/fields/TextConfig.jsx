import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";
import { RAW, I18N } from "../../constants/textModes";

export function TextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const text = field.text || { text: "", mode: RAW };

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      text: { ...text, text: e.target.value },
      config: [],
    });
  };

  const handleModeChange = (newMode) => {
    exchangeField(fieldIndex, {
      ...field,
      text: { ...text, mode: newMode },
      config: [],
    });
  };

  return (
    <div className="config-field-text">
      <h3>
        <Icon name="text" /> Configuració del text
      </h3>
      <TextComponent
        label="Text"
        text={text.text || ""}
        placeholder="Text"
        handleTextChange={handleTextChange}
        mode={text.mode}
        onModeChange={handleModeChange}
      />
    </div>
  );
}
