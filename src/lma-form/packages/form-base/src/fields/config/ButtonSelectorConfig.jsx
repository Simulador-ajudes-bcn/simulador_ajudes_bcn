import { useState } from "react";
import { Icon } from "../../components/Icon";
import { RAW } from "../../constants";
import { Text } from "../../components/Text";
import { SimpleText } from "../../components/SimpleText";
import { InputPairs } from "../../components/InputPairs";
import { SelectOptionConfig } from "./SelectOptionConfig";

function ButtonOption({ option, index, onRemove, onUpdate }) {
  const label = option.label?.text || option.value || "Opció";
  const [isExpanded, setIsExpanded] = useState(false);
  const hasConditions = option.conditions && option.conditions.length > 0;

  return (
    <details
      className="select-option"
      open={isExpanded}
      onToggle={(e) => setIsExpanded(e.target.open)}
    >
      <summary>
        <span className="select-option-label">{label}</span>
        <div className="select-option-actions">
          {hasConditions && <Icon name="condition" />}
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
        </div>
      </summary>
      <div className="select-option-content">
        <SelectOptionConfig
          option={option}
          onChange={(updatedOption) => onUpdate(index, updatedOption)}
        />
      </div>
    </details>
  );
}

function ButtonOptionsContainer({ items, onItemsChange }) {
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
          <ButtonOption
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

export function ButtonSelectorConfig({ field, fieldIndex, onFieldChange }) {
  const label = field.label || { text: "", mode: RAW };
  const name = field.name || "";
  const items = field.items || [];

  const handleLabelChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      label: { ...label, text: e.target.value },
      config: field.config || [],
    });
  };

  const handleModeChange = (newMode) => {
    onFieldChange(fieldIndex, {
      ...field,
      label: { ...label, mode: newMode },
      config: field.config || [],
    });
  };

  const handleNameChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      name: e.target.value,
      config: field.config || [],
    });
  };

  const handleItemsChange = (newItems) => {
    onFieldChange(fieldIndex, {
      ...field,
      items: newItems,
      config: field.config || [],
    });
  };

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
    <div className="config-field-button-selector">
      <h3>
        <Icon name="radio" /> Configuració del selector per botons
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
      <ButtonOptionsContainer items={items} onItemsChange={handleItemsChange} />
    </div>
  );
}
