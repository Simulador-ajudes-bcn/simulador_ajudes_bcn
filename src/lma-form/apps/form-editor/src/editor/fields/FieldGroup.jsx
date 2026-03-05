import { Fragment } from "react";
import { Icon } from "../../shared/icons";
import { FieldContainer } from "./FieldContainer";
import { DropArea } from "../components/DropArea";
import { getFieldsForGroup, getFieldComponent, FIELD_TYPES } from "./fieldRegistry";

// Group-specific type chooser that uses group exchange function
// Automatically uses only fields that are allowed in groups (from registry)
function GroupFieldTypeChooser({ groupIndex, fieldIndex, onExchangeField }) {
  const groupFields = getFieldsForGroup();

  const exchangeTo = (type) => () => {
    const baseField = { type, config: [] };
    onExchangeField(groupIndex, fieldIndex, baseField);
  };

  return (
    <ul>
      {groupFields.map(({ type, icon, label }, index) => (
        <li key={index} onClick={exchangeTo(type)}>
          <Icon name={icon} />
          {label}
        </li>
      ))}
    </ul>
  );
}

function renderGroupFieldComponent({ field, index, groupIndex, onExchangeField }) {
  // Special case: chooser field
  if (field.type === FIELD_TYPES.CHOOSER) {
    return <GroupFieldTypeChooser groupIndex={groupIndex} fieldIndex={index} onExchangeField={onExchangeField} />;
  }

  // Get component from registry for all other field types
  const Component = getFieldComponent(field.type);
  if (!Component) {
    return <div>Unknown field type: {field.type}</div>;
  }

  return <Component field={field} />;
}

export function FieldGroup({ field, fieldIndex, onAddField, onRemoveField, onExchangeField, onMoveField, onSelectField, selectedFieldIndex }) {
  const groupFields = field.fields || [];

  const handleDrop = (fromType, fromIndex, toIndex) => {
    if (
      fromIndex !== toIndex &&
      fromIndex >= 0 &&
      toIndex >= 0 &&
      toIndex !== fromIndex + 1
    ) {
      onMoveField(fieldIndex, fromIndex, toIndex);
    }
  };

  return (
    <div className="field-group">
      <DropArea
        key="button-0"
        onClick={() => onAddField(fieldIndex, 0)}
        position={0}
        onDrop={handleDrop}
        parentIndex={fieldIndex}
      />
      {groupFields.map((currentField, index) => (
        <Fragment key={currentField.id || `field-${index}`}>
          <FieldContainer
            field={currentField}
            index={index}
            onRemove={() => onRemoveField(fieldIndex, index)}
            onSelect={() => onSelectField(fieldIndex, index)}
            isSelected={selectedFieldIndex === index}
          >
            {renderGroupFieldComponent({
              field: currentField,
              index,
              groupIndex: fieldIndex,
              onExchangeField
            })}
          </FieldContainer>
          <DropArea
            onClick={() => onAddField(fieldIndex, index + 1)}
            position={index + 1}
            onDrop={handleDrop}
            parentIndex={fieldIndex}
          />
        </Fragment>
      ))}
    </div>
  );
}
