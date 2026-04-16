import { Fragment } from "react";
import { Icon } from "../components/Icon";
import {
  getFieldsForGroup,
  getFieldRenderer,
  FIELD_TYPES,
} from "./fieldRegistry";
import { getFieldProps } from "./fieldUtils";
import { evaluateFieldConditions } from "../utils/evaluateConditions";

// Group-specific type chooser that uses group exchange function
// Automatically uses only fields that are allowed in groups (from registry)
export function GroupFieldTypeChooser({
  groupIndex,
  fieldIndex,
  onExchangeField,
}) {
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

export function renderGroupFieldComponent({
  field,
  index,
  groupIndex,
  onExchangeField,
  pageState,
}) {
  // Special case: chooser field
  if (field.type === FIELD_TYPES.CHOOSER) {
    return (
      <GroupFieldTypeChooser
        groupIndex={groupIndex}
        fieldIndex={index}
        onExchangeField={onExchangeField}
      />
    );
  }

  // Get renderer from registry for all other field types
  const Renderer = getFieldRenderer(field.type);
  if (!Renderer) {
    return <div>Unknown field type: {field.type}</div>;
  }

  // Pass pageState down to child field
  const enhancedField = {
    ...field,
    _pageState: pageState,
  };

  return <Renderer field={enhancedField} onEditor={true} />;
}

/**
 * FieldGroup component - displays a group of fields
 * Can be used with or without editor features (FieldContainer/DropArea)
 *
 * @param {Object} props
 * @param {Object} props.field - Field data containing fields array
 * @param {number} props.fieldIndex - Index of this group in parent
 * @param {Function} [props.onAddField] - Callback for adding field (editor only)
 * @param {Function} [props.onRemoveField] - Callback for removing field (editor only)
 * @param {Function} [props.onExchangeField] - Callback for exchanging field type (editor only)
 * @param {Function} [props.onMoveField] - Callback for moving field (editor only)
 * @param {Function} [props.onSelectField] - Callback for selecting field (editor only)
 * @param {number} [props.selectedFieldIndex] - Currently selected field index (editor only)
 * @param {Component} [props.FieldContainer] - Editor's FieldContainer component (optional)
 * @param {Component} [props.DropArea] - Editor's DropArea component (optional)
 */
export function FieldGroup({
  field,
  fieldIndex,
  onAddField,
  onRemoveField,
  onExchangeField,
  onMoveField,
  onSelectField,
  selectedFieldIndex,
  FieldContainer,
  DropArea,
}) {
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

  const fieldProps = getFieldProps(field);
  const { className: cssClasses, ...otherProps } = fieldProps;

  // Get pageState from the field (passed down from parent)
  const pageState = field._pageState || {};

  // Simple render without editor features
  if (!FieldContainer || !DropArea) {
    return (
      <div
        className={`field-group${cssClasses ? ` ${cssClasses}` : ""}`}
        {...otherProps}
      >
        {groupFields.map((currentField, index) => {
          const Renderer = getFieldRenderer(currentField.type);
          if (!Renderer) return null;

          // Evaluate field conditions
          const shouldShow = evaluateFieldConditions(currentField.config, pageState);

          // Don't render if conditions are not met
          if (!shouldShow) {
            return null;
          }

          // Pass pageState down to child field
          const enhancedField = {
            ...currentField,
            _pageState: pageState,
          };

          return <Renderer key={index} field={enhancedField} />;
        })}
      </div>
    );
  }

  // Full editor render with FieldContainer and DropArea
  return (
    <div
      className={`field-group${cssClasses ? ` ${cssClasses}` : ""}`}
      {...otherProps}
    >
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
              onExchangeField,
              pageState,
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
