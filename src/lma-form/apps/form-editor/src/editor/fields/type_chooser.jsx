import { useFormFields } from "../hooks/fields";
import { Icon } from "../../shared/icons";
import { getFieldsForChooser, FIELD_TYPES } from "./fieldRegistry";

/**
 * Export choosers in the old format for backward compatibility
 * This is a lazy getter to avoid circular dependency issues
 */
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

// Deprecated: use getChoosers() instead
export const choosers = new Proxy({}, {
  get(target, prop) {
    return getChoosers()[prop];
  },
  ownKeys() {
    return Object.keys(getChoosers());
  },
  getOwnPropertyDescriptor(target, prop) {
    return Object.getOwnPropertyDescriptor(getChoosers(), prop);
  }
});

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
