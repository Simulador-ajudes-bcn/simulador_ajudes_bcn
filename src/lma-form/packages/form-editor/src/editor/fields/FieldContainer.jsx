import { useState } from "react";
import {
  Icon,
  configElementChoosers,
  getFieldDefinition,
  ConfigElementIcon,
} from "form-base";

export function FieldContainer({
  field,
  index,
  onRemove,
  onSelect,
  isSelected,
  children,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fieldDef = getFieldDefinition(field.type);
  const config = field.config || [];

  let header = null;
  if (fieldDef) {
    const iconName = fieldDef.icon;
    const verboseName = fieldDef.label;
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
            {(() => {
              // Separate conditions from other config elements
              const conditionElements = config.filter(
                (el) => el.type === "conditions"
              );
              const otherElements = config.filter(
                (el) => el.type !== "conditions"
              );

              return (
                <>
                  {/* Render other config elements individually */}
                  {otherElements.map((element, idx) => {
                    const [iconName] = configElementChoosers[element.type] || [];
                    return iconName ? (
                      <ConfigElementIcon
                        key={idx}
                        type={element.type}
                        props={element.props}
                        iconName={iconName}
                      />
                    ) : null;
                  })}
                  {/* Render all conditions as a single icon with combined tooltip */}
                  {conditionElements.length > 0 && (
                    <ConfigElementIcon
                      type="conditions"
                      props={{ conditionLists: conditionElements.map((el) => el.props) }}
                      iconName={configElementChoosers.conditions?.[0] || "condition"}
                    />
                  )}
                </>
              );
            })()}
            <button onClick={onRemove} aria-label={"Remove field"}>
              <Icon name={"trash"} />
            </button>
          </div>
        </div>
        <div className={`field ${field.type}`}>{children}</div>
      </div>
    </div>
  );
}
