import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";

export function InputTextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleLabelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      config: { ...field.config, label: e.target.value },
    });
  };

  return (
    <div className="config-field-input-text">
      <h3>
        <Icon name="input" /> Configuració del camp de text
      </h3>
      <TextComponent
        label="Etiqueta"
        text={field.config?.label || ""}
        placeholder="Etiqueta"
        handleTextChange={handleLabelChange}
      />
    </div>
  );
}
