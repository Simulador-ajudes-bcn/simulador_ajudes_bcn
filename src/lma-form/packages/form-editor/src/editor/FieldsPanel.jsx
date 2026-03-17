import { Fragment } from "react";
import { useFormFields } from "./hooks/fields";
import { useNavigation } from "./hooks/navigation";
import { usePages } from "./hooks/pages";
import { FieldTypeChooser } from "./fields";
import { FieldContainer } from "./fields/FieldContainer";
import { DropArea } from "./components/DropArea";
import { getFieldComponent, FIELD_TYPES, FieldGroup } from "form-base";

function renderFieldComponent({
  field,
  index,
  groupHandlers,
  selectedGroupFieldIndex,
}) {
  // Special case: chooser field
  if (field.type === FIELD_TYPES.CHOOSER) {
    return <FieldTypeChooser index={index} />;
  }

  // Special case: group field needs extra props
  if (field.type === FIELD_TYPES.GROUP) {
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
        FieldContainer={FieldContainer}
        DropArea={DropArea}
      />
    );
  }

  // Get component from registry for all other field types
  const Component = getFieldComponent(field.type);
  if (!Component) {
    return <div>Unknown field type: {field.type}</div>;
  }

  return <Component field={field} oneditor={true} />;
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
      <DropArea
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
            {renderFieldComponent({
              field: currentField,
              index,
              groupHandlers,
              selectedGroupFieldIndex:
                selectedFieldIndex === index ? selectedGroupFieldIndex : -1,
            })}
          </FieldContainer>
          <DropArea
            onClick={() => addNewField(index + 1)}
            position={index + 1}
            onDrop={handleDrop}
          />
        </Fragment>
      ))}
    </div>
  );
}
