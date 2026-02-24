import { Fragment, useState } from "react";
import { useFormFields } from "./hooks/fields";
import { useNavigation } from "./hooks/navigation";
import { usePages } from "./hooks/pages";
import { FieldTypeChooser } from "./fields";
import { choosers } from "./fields/type_chooser";
import { Icon } from "../shared/icons";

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

function FieldInputText({ field }) {
  const label = field.config?.label || "Etiqueta";
  const text = field.config?.text || "";
  return (
    <div>
      <label>{label}</label>
      <input type="text" value={text} readOnly placeholder="Camp de text" />
    </div>
  );
}

function FieldText({ field }) {
  const text = field.config?.text || "Text";
  return <div>{text}</div>;
}

function FieldTitle({ field }) {
  const Tag = field.config?.level || "h2";
  const text = field.config?.text || "Títol";
  return <Tag>{text}</Tag>;
}

function getFieldComponent({ field, index }) {
  switch (field.type) {
    case "chooser":
      return <FieldTypeChooser index={index} />;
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

function FieldContainer({ field, index, onRemove, onSelect, isSelected }) {
  const [isDragging, setIsDragging] = useState(false);
  const chooser = choosers[field.type];
  let header = null;
  if (chooser) {
    const [iconName, verboseName] = chooser;
    header = (
      <>
        <Icon name={iconName} />
        {verboseName}
      </>
    );
  }

  const handleDragStart = (e) => {
    const dataSent = { fromType: "field-container", index: index };
    e.dataTransfer.setData("text/plain", JSON.stringify(dataSent));
    e.dataTransfer.effectAllowed = "move";
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (field.type !== "chooser" && onSelect) {
      onSelect();
    }
  };

  const selectedClass = isSelected ? "selected" : "";

  return (
    <div
      className={`field-container ${isDragging ? "dragging" : ""}`}
      onDragOver={handleDragOver}
    >
      <div className={`field-control ${selectedClass}`} onClick={handleClick}>
        <div
          className="field-menu"
          draggable="true"
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div>{header}</div>
          <div className="buttons">
            <button onClick={onRemove} aria-label={"Remove field"}>
              <Icon name={"trash"} />
            </button>
          </div>
        </div>
        <div className={`field ${field.type}`}>
          {getFieldComponent({ field, index })}
        </div>
      </div>
    </div>
  );
}

export function FieldsPanel() {
  const {
    currentPageFields,
    addNewField,
    currentPage,
    removeField,
    moveField,
    selectField,
  } = useFormFields();
  const { currentConfig, currentPageIdx } = useNavigation();
  const { changeActivePage } = usePages();

  if (!currentPage) return null;

  const selectedFieldIndex =
    currentConfig?.type === "field" ? currentConfig.index : -1;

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
          />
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
