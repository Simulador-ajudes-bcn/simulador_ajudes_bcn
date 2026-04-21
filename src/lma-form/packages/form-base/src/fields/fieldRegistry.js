import { FieldTitle } from "./renderers/FieldTitle";
import { FieldText } from "./renderers/FieldText";
import { FieldInputText } from "./renderers/FieldInputText";
import { FieldInputNumber } from "./renderers/FieldInputNumber";
import { FieldInputMoney } from "./renderers/FieldInputMoney";
import { FieldSelect } from "./renderers/FieldSelect";
import { FieldRadioSelector } from "./renderers/FieldRadioSelector";
import { FieldButtonSelector } from "./renderers/FieldButtonSelector";
import { FieldSeparator } from "./renderers/FieldSeparator";
import { FieldYesNo } from "./renderers/FieldYesNo";
import { FieldGroup } from "./FieldGroup";

import { TitleConfig } from "./config/TitleConfig";
import { TextConfig } from "./config/TextConfig";
import { InputTextConfig } from "./config/InputTextConfig";
import { InputNumberConfig } from "./config/InputNumberConfig";
import { InputMoneyConfig } from "./config/InputMoneyConfig";
import { SelectConfig } from "./config/SelectConfig";
import { RadioSelectorConfig } from "./config/RadioSelectorConfig";
import { ButtonSelectorConfig } from "./config/ButtonSelectorConfig";
import { YesNoConfig } from "./config/YesNoConfig";
import { GroupConfig } from "./config/GroupConfig";

/**
 * Field type constants
 */
export const FIELD_TYPES = {
  CHOOSER: "chooser",
  TITLE: "title",
  TEXT: "text",
  INPUT_TEXT: "input-text",
  INPUT_NUMBER: "input-number",
  INPUT_MONEY: "input-money",
  SELECT: "select",
  RADIO_SELECTOR: "radio-selector",
  BUTTON_SELECTOR: "button-selector",
  YESNO: "yesno",
  SEPARATOR: "separator",
  GROUP: "group",
};

/**
 * Internal field registry (mutable)
 * Use registration API to add custom fields
 */
let _fieldRegistry = {};

/**
 * Initialize built-in fields
 */
const initializeBuiltInFields = () => {
  _fieldRegistry = {
    [FIELD_TYPES.TITLE]: {
      icon: "title",
      label: "Títol",
      renderer: FieldTitle,
      config: TitleConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.TEXT]: {
      icon: "text",
      label: "Paràgraf",
      renderer: FieldText,
      config: TextConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.INPUT_TEXT]: {
      icon: "input",
      label: "Camp de text",
      renderer: FieldInputText,
      config: InputTextConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.INPUT_NUMBER]: {
      icon: "inputnumber",
      label: "Camp numèric",
      renderer: FieldInputNumber,
      config: InputNumberConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.INPUT_MONEY]: {
      icon: "euro",
      label: "Camp de diners",
      renderer: FieldInputMoney,
      config: InputMoneyConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.SELECT]: {
      icon: "select",
      label: "Selector",
      renderer: FieldSelect,
      config: SelectConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.RADIO_SELECTOR]: {
      icon: "radio",
      label: "Selector per ràdio",
      renderer: FieldRadioSelector,
      config: RadioSelectorConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.BUTTON_SELECTOR]: {
      icon: "radio",
      label: "Selector per botons",
      renderer: FieldButtonSelector,
      config: ButtonSelectorConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.YESNO]: {
      icon: "yesno",
      label: "Sí/No",
      renderer: FieldYesNo,
      config: YesNoConfig,
      allowInGroup: true,
    },
    [FIELD_TYPES.SEPARATOR]: {
      icon: "separator",
      label: "Separador",
      renderer: FieldSeparator,
      config: null, // No config panel needed
      allowInGroup: true,
    },
    [FIELD_TYPES.GROUP]: {
      icon: "group",
      label: "Grup",
      renderer: FieldGroup,
      config: GroupConfig,
      allowInGroup: true,
    },
  };
};

/**
 * Register a new field type
 * @param {string} type - Unique field type identifier
 * @param {Object} definition - Field definition
 * @param {string} definition.icon - Icon name
 * @param {string} definition.label - Display label
 * @param {React.Component} definition.renderer - Field renderer component
 * @param {React.Component} [definition.config] - Config panel component (optional)
 * @param {boolean} [definition.allowInGroup=true] - Can field be used in groups
 */
export const registerField = (type, definition) => {
  if (!type || typeof type !== "string") {
    throw new Error("Field type must be a non-empty string");
  }
  if (!definition.renderer) {
    throw new Error("Field definition must include a renderer");
  }

  _fieldRegistry[type] = {
    icon: definition.icon || "default",
    label: definition.label || type,
    renderer: definition.renderer,
    config: definition.config || null,
    allowInGroup: definition.allowInGroup !== false, // default true
  };
};

/**
 * Unregister a field type
 * @param {string} type - Field type to remove
 */
export const unregisterField = (type) => {
  delete _fieldRegistry[type];
};

/**
 * Check if a field type is registered
 * @param {string} type - Field type to check
 * @returns {boolean} True if field is registered
 */
export const isFieldRegistered = (type) => {
  return !!_fieldRegistry[type];
};

// Initialize built-in fields on module load
initializeBuiltInFields();

/**
 * Centralized field registry (for backward compatibility)
 * @deprecated Use registration API instead
 */
export const fieldRegistry = _fieldRegistry;

/**
 * Get the full field definition for a given field type
 * @param {string} fieldType - The field type string
 * @returns {Object|null} Field definition or null if not found
 */
export const getFieldDefinition = (fieldType) => {
  return _fieldRegistry[fieldType] || null;
};

/**
 * Get the React component for rendering a field type
 * @param {string} fieldType - The field type string
 * @returns {React.Component|null} Field renderer component or null if not found
 */
export const getFieldRenderer = (fieldType) => {
  const def = getFieldDefinition(fieldType);
  return def?.renderer || null;
};

/**
 * @deprecated Use getFieldRenderer instead
 */
export const getFieldComponent = getFieldRenderer;

/**
 * Get the config panel component for a field type
 * @param {string} fieldType - The field type string
 * @returns {React.Component|null} Config component or null if not available
 */
export const getFieldConfig = (fieldType) => {
  const def = getFieldDefinition(fieldType);
  return def?.config || null;
};

/**
 * Get all fields that should appear in the field type chooser
 * @returns {Array} Array of field definitions with type, icon, and label
 */
export const getFieldsForChooser = () => {
  return Object.entries(_fieldRegistry)
    .filter(([type]) => type !== FIELD_TYPES.CHOOSER)
    .map(([type, def]) => ({
      type,
      icon: def.icon,
      label: def.label,
    }));
};

/**
 * Get all fields that can be added inside groups
 * @returns {Array} Array of field definitions with type, icon, and label
 */
export const getFieldsForGroup = () => {
  return Object.entries(_fieldRegistry)
    .filter(([type, def]) => def.allowInGroup)
    .map(([type, def]) => ({
      type,
      icon: def.icon,
      label: def.label,
    }));
};
