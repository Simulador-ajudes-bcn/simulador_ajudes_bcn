import { getFieldConfig, FIELD_TYPES } from "../fields/fieldRegistry";
import { FieldConfigContainer } from "./FieldConfigContainer";

function NotImplemented({ field }) {
  return <p>Camp «{field.type}»: not implemented</p>;
}

export function FieldConfig({ field, fieldIndex }) {
  // Don't show config for chooser fields
  if (!field || field.type === FIELD_TYPES.CHOOSER) {
    return null;
  }

  // Get config component from registry
  const Component = getFieldConfig(field.type) || NotImplemented;

  return (
    <FieldConfigContainer field={field} fieldIndex={fieldIndex}>
      <Component field={field} fieldIndex={fieldIndex} />
    </FieldConfigContainer>
  );
}
