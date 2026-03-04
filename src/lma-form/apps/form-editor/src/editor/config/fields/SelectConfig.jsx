import { useState } from "react";
import { useFormFields } from "../../hooks/fields";
import { Icon } from "../../../shared/icons";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { SelectOptionConfig } from "./SelectOptionConfig";
import { RAW } from "../../constants/textModes";

function SelectOption({ option, index, onRemove, onUpdate }) {
  const label = option.label?.text || option.value || "Opció";
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <details className="select-option" open={isExpanded} onToggle={(e) => setIsExpanded(e.target.open)}>
      <summary>
        <span className="select-option-label">{label}</span>
        <button
          className="select-option-remove"
          onClick={(e) => {
            e.preventDefault();
            onRemove(index);
          }}
          aria-label="Eliminar opció"
        >
          <Icon name="trash" />
        </button>
      </summary>
      <div className="select-option-content">
        <SelectOptionConfig option={option} onChange={(updatedOption) => onUpdate(index, updatedOption)} />
      </div>
    </details>
  );
}

function SelectOptionsContainer({ items, onItemsChange }) {
  const handleAddOption = () => {
    const newOption = {
      value: "",
      label: { text: "", mode: RAW },
    };
    onItemsChange([...items, newOption]);
  };

  const handleRemoveOption = (index) => {
    onItemsChange(items.filter((_, i) => i !== index));
  };

  const handleUpdateOption = (index, updatedOption) => {
    const newItems = [...items];
    newItems[index] = updatedOption;
    onItemsChange(newItems);
  };

  return (
    <div className="select-options-container">
      <h4>Opcions del selector</h4>
      <div className="select-options-list">
        {items.map((option, index) => (
          <SelectOption
            key={index}
            option={option}
            index={index}
            onRemove={handleRemoveOption}
            onUpdate={handleUpdateOption}
          />
        ))}
      </div>
      <button className="add-select-option" onClick={handleAddOption}>
        Afegir opció
      </button>
    </div>
  );
}

export function SelectConfig({ field, fieldIndex }) {
  const { exchangeField } = useFormFields();

  const label = field.label || { text: "", mode: RAW };
  const name = field.name || "";
  const items = field.items || [];

  const handleLabelChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      label: { ...label, text: e.target.value },
      config: { ...field.config },
    });
  };

  const handleModeChange = (newMode) => {
    exchangeField(fieldIndex, {
      ...field,
      label: { ...label, mode: newMode },
      config: { ...field.config },
    });
  };

  const handleNameChange = (e) => {
    exchangeField(fieldIndex, {
      ...field,
      name: e.target.value,
      config: { ...field.config },
    });
  };

  const handleItemsChange = (newItems) => {
    exchangeField(fieldIndex, {
      ...field,
      items: newItems,
      config: { ...field.config },
    });
  };

  return (
    <div className="config-field-select">
      <h3>
        <Icon name="select" /> Configuració del selector
      </h3>
      <SimpleText
        label="Nom"
        value={name}
        placeholder="Nom del camp"
        onChange={handleNameChange}
      />
      <Text
        label="Etiqueta"
        text={label.text || ""}
        placeholder="Etiqueta"
        handleTextChange={handleLabelChange}
        mode={label.mode}
        onModeChange={handleModeChange}
      />
      <SelectOptionsContainer items={items} onItemsChange={handleItemsChange} />
    </div>
  );
}
