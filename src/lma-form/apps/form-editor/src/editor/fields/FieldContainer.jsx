import { useState } from "react";
import { choosers } from "../fields/type_chooser";
import { Icon } from "../../shared/icons";
import { configElementChoosers } from "../config/FieldConfigContainer";

export function FieldContainer({ field, index, onRemove, onSelect, isSelected, children }) {
  const [isDragging, setIsDragging] = useState(false);
  const chooser = choosers[field.type];
  const config = field.config || [];

  let header = null;
  if (chooser) {
    const [iconName, verboseName] = chooser;
    const displayName = field.name || verboseName;
    header = (
      <>
        <Icon name={iconName} />
        {displayName}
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
            {config.map((element, idx) => {
              const [iconName] = configElementChoosers[element.type] || [];
              return iconName ? (
                <Icon key={idx} name={iconName} />
              ) : null;
            })}
            <button onClick={onRemove} aria-label={"Remove field"}>
              <Icon name={"trash"} />
            </button>
          </div>
        </div>
        <div className={`field ${field.type}`}>
          {children}
        </div>
      </div>
    </div>
  );
}