import { Fragment, useState } from "react";
import { Icon } from "../../shared/icons";
import { FieldContainer } from "../components/FieldContainer";
import { choosers } from "./type_chooser";
import { FieldInputText } from "./FieldInputText";
import { FieldText } from "./FieldText";
import { FieldTitle } from "./FieldTitle";

function AddFieldButton({ onClick, position, onDrop, parentIndex }) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const classes = isDraggingOver ? "field-container dark" : "field-container";

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dataSent = JSON.parse(e.dataTransfer.getData("text/plain"));
    setIsDraggingOver(false);
    onDrop(dataSent.fromType, dataSent.index, position);
  };

  return (
    <div
      className={classes}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <button
        onClick={onClick}
        aria-label={`Add field at position ${position}`}
        className="add-field"
      >
        +
      </button>
    </div>
  );
}

// Group-specific type chooser that uses group exchange function
function GroupFieldTypeChooser({ groupIndex, fieldIndex, onExchangeField }) {
  const exchangeTo = (type) => () => {
    const baseField = { type, config: [] };
    onExchangeField(groupIndex, fieldIndex, baseField);
  };

  return (
    <ul>
      {Object.keys(choosers)
        .filter(key => key !== "group") // Filter out group type to prevent nesting
        .map((key, index) => {
          const chooser = choosers[key];
          const [icon, verboseName] = chooser;
          return (
            <li key={index} onClick={exchangeTo(key)}>
              <Icon name={icon} />
              {verboseName}
            </li>
          );
        })}
    </ul>
  );
}

function getFieldComponent({ field, index, groupIndex, onExchangeField }) {
  switch (field.type) {
    case "chooser":
      return <GroupFieldTypeChooser groupIndex={groupIndex} fieldIndex={index} onExchangeField={onExchangeField} />;
    case "title":
      return <FieldTitle field={field} />;
    case "input-text":
      return <FieldInputText field={field} />;
    case "text":
      return <FieldText field={field} />;
    default:
      return null;
  }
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
      <AddFieldButton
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
            {getFieldComponent({
              field: currentField,
              index,
              groupIndex: fieldIndex,
              onExchangeField
            })}
          </FieldContainer>
          <AddFieldButton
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
