import { Fragment, useState } from "react";
import { useFormFields } from "./hooks/fields";
import { useNavigation } from "./hooks/navigation";
import { usePages } from "./hooks/pages";
import {
  FieldTypeChooser,
  FieldInputText,
  FieldInputNumber,
  FieldSelect,
  FieldText,
  FieldTitle,
  FieldGroup,
  FieldSeparator,
} from "./fields";
import { FieldContainer } from "./components/FieldContainer";

function AddFieldButton({ onClick, position, onDrop }) {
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
    console.log(
      "Moving from",
      dataSent.fromType,
      dataSent.index,
      "to",
      position,
    );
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

function getFieldComponent({ field, index, groupHandlers, selectedGroupFieldIndex }) {
  switch (field.type) {
    case "chooser":
      return <FieldTypeChooser index={index} />;
    case "title":
      return <FieldTitle field={field} />;
    case "input-text":
      return <FieldInputText field={field} />;
    case "input-number":
      return <FieldInputNumber field={field} />;
    case "select":
      return <FieldSelect field={field} />;
    case "text":
      return <FieldText field={field} />;
    case "separator":
      return <FieldSeparator field={field} />;
    case "group":
      return (
        <FieldGroup
          field={field}
          fieldIndex={index}
          onAddField={groupHandlers.addNewFieldToGroup}
          onRemoveField={groupHandlers.removeFieldFromGroupAtIndex}
          onExchangeField={groupHandlers.exchangeFieldInGroupAtIndex}
          onMoveField={groupHandlers.moveFieldInGroup}
          onSelectField={groupHandlers.selectGroupField}
          selectedFieldIndex={selectedGroupFieldIndex}
        />
      );
    default:
      return null;
  }
}


export function FieldsPanel() {
  const {
    currentPageFields,
    addNewField,
    currentPage,
    removeField,
    moveField,
    selectField,
    addNewFieldToGroup,
    removeFieldFromGroupAtIndex,
    exchangeFieldInGroupAtIndex,
    moveFieldInGroup,
    selectGroupField,
    exchangeField,
  } = useFormFields();
  const { currentConfig, currentPageIdx } = useNavigation();
  const { changeActivePage } = usePages();

  if (!currentPage) return null;

  const selectedFieldIndex =
    currentConfig?.type === "field" ? currentConfig.index : -1;
  const selectedGroupFieldIndex =
    currentConfig?.type === "group-field" ? currentConfig.fieldIndex : -1;

  const groupHandlers = {
    addNewFieldToGroup,
    removeFieldFromGroupAtIndex,
    exchangeFieldInGroupAtIndex,
    moveFieldInGroup,
    selectGroupField,
  };

  const handleBackgroundClick = () => {
    if (currentPageIdx !== null) {
      changeActivePage(currentPageIdx);
    }
  };

  const handleDrop = (fromType, fromIndex, toIndex) => {
    console.log("Final move:", fromType, fromIndex, "->", toIndex);
    if (
      fromIndex !== toIndex &&
      fromIndex >= 0 &&
      toIndex >= 0 &&
      toIndex !== fromIndex + 1
    ) {
      moveField(fromIndex, toIndex);
    }
  };

  return (
    <div className="field-panel" onClick={handleBackgroundClick}>
      <AddFieldButton
        key="button-0"
        onClick={() => addNewField(0)}
        position={0}
        onDrop={handleDrop}
      />
      {currentPageFields.map((currentField, index) => (
        <Fragment key={currentField.id || `field-${index}`}>
          <FieldContainer
            field={currentField}
            index={index}
            onRemove={() => removeField(index)}
            onSelect={() => selectField(index)}
            isSelected={selectedFieldIndex === index}
          >
            {getFieldComponent({
              field: currentField,
              index,
              groupHandlers,
              selectedGroupFieldIndex: selectedFieldIndex === index ? selectedGroupFieldIndex : -1
            })}
          </FieldContainer>
          <AddFieldButton
            onClick={() => addNewField(index + 1)}
            position={index + 1}
            onDrop={handleDrop}
          />
        </Fragment>
      ))}
    </div>
  );
}
