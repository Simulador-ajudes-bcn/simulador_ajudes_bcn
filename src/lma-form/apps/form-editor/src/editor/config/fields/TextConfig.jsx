import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";

export function TextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleTextChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, text: e.target.value },
    });
  };

  return (
    <div className="config-field-text">
      <h3>
        <Icon name="text" /> Configuració del text
      </h3>
      <TextComponent
        label="Text"
        text={field.config?.text || ""}
        placeholder="Text"
        handleTextChange={handleTextChange}
      />
    </div>
  );
}
