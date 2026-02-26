import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { TextComponent } from "../../components/TextComponent";

export function InputTextConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const handleLabelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      label: e.target.value,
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
        text={field.label || ""}
        placeholder="Etiqueta"
        handleTextChange={handleLabelChange}
      />
    </div>
  );
}
