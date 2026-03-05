import { getFieldConfig, FIELD_TYPES } from "../fields/fieldRegistry";

function NotImplemented({ field }) {
  return <p>Camp «{field.type}»: not implemented</p>;
}

/**
 * FieldConfig - Renders the configuration panel for a field
 * @param {Object} field - The field to configure
 * @param {number} fieldIndex - Index of the field
 * @param {Function} onFieldChange - Callback when field changes
 */
export function FieldConfig({ field, fieldIndex, onFieldChange }) {
  // Don't show config for chooser fields
  if (!field || field.type === FIELD_TYPES.CHOOSER) {
    return null;
  }

  // Get config component from registry
  const Component = getFieldConfig(field.type) || NotImplemented;

  return (
    <Component
      field={field}
      fieldIndex={fieldIndex}
      onFieldChange={onFieldChange}
    />
  );
}
