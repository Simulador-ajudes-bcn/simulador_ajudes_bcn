import { useFormFields } from "../hooks/fields";
import { getFieldsForChooser, FIELD_TYPES, Icon } from "form-base";

export function FieldTypeChooser({ index }) {
  const { exchangeField } = useFormFields();
  const chooserFields = getFieldsForChooser();

  const exchangeTo = (type) => () => {
    const baseField = { type, config: [] };
    // Initialize fields array for group type
    if (type === FIELD_TYPES.GROUP) {
      baseField.fields = [];
    }
    exchangeField(index, baseField);
  };

  return (
    <ul>
      {chooserFields.map(({ type, icon, label }, idx) => (
        <li key={idx} onClick={exchangeTo(type)}>
          <Icon name={icon} />
          {label}
        </li>
      ))}
    </ul>
  );
}
