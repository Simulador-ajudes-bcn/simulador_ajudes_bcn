import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";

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
      <label>
        Etiqueta
        <input
          type="text"
          value={field.config?.label || ""}
          onChange={handleLabelChange}
          placeholder="Etiqueta"
        />
      </label>
    </div>
  );
}
