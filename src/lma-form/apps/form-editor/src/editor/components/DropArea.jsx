import { useState } from "react";

function AddFieldButton({ onClick, position }) {
  return (
      <button
        onClick={onClick}
        aria-label={`Add field at position ${position}`}
        className="add-field"
      >
        +
      </button>
  );
}

/**
 * Area del FieldsPanel on s'arrosseguen els camps. També és el contenidor del
 * butó que afegeix camps al formulari.
 *
 * @param {Object} props
 * @param {Function} props.onClick - Called when button is clicked
 * @param {number} props.position - Position where field will be added
 * @param {Function} props.onDrop - Called when a field is dropped here
 * @param {number} [props.parentIndex] - Optional parent index for group fields
 */
export function DropArea({ onClick, position, onDrop }) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const classes = isDraggingOver ? "field-container dark" : "field-container";

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);

    const dataReceived = e.dataTransfer.getData("text/plain");
    if (!dataReceived) return;

    try {
      const dataSent = JSON.parse(dataReceived);
      onDrop(dataSent.fromType, dataSent.index, position);
    } catch (error) {
      console.error("Failed to parse drag data:", error);
    }
  };

  return (
    <div
      className={classes}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <AddFieldButton onClick={onClick} position={position} />
    </div>
  );
}
