import { useFormFields } from "../hooks/fields";
import { getFieldsForChooser, FIELD_TYPES, Icon } from "form-base";

let _choosersCache = null;
export const getChoosers = () => {
  if (!_choosersCache) {
    const fields = getFieldsForChooser();
    _choosersCache = Object.fromEntries(
      fields.map(({ type, icon, label }) => [type, [icon, label]])
    );
  }
  return _choosersCache;
};

function getChooserButton(fieldDef, exchangeFunc, index) {
  const { type, icon, label } = fieldDef;
  return (
    <li key={index} onClick={exchangeFunc(type)}>
      <Icon name={icon} />
      {label}
    </li>
  );
}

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
      {chooserFields.map((fieldDef, idx) =>
        getChooserButton(fieldDef, exchangeTo, idx),
      )}
    </ul>
  );
}
