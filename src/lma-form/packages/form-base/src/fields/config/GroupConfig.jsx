import { Icon } from "../../components/Icon";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";

export function GroupConfig({ field, fieldIndex, onFieldChange }) {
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
    <div className="config-field-group">
      <h3>
        <Icon name="group" /> Configuració del grup
      </h3>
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
