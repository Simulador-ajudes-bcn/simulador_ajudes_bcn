import { FieldTitle } from "./renderers/FieldTitle";
import { FieldText } from "./renderers/FieldText";
import { FieldInputText } from "./renderers/FieldInputText";
import { FieldInputNumber } from "./renderers/FieldInputNumber";
import { FieldSelect } from "./renderers/FieldSelect";
import { FieldSeparator } from "./renderers/FieldSeparator";
import { FieldGroup } from "./FieldGroup";

import { TitleConfig } from "./config/TitleConfig";
import { TextConfig } from "./config/TextConfig";
import { InputTextConfig } from "./config/InputTextConfig";
import { InputNumberConfig } from "./config/InputNumberConfig";
import { SelectConfig } from "./config/SelectConfig";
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
  SELECT: "select",
  SEPARATOR: "separator",
  GROUP: "group",
};

/**
 * Centralized field registry
 * All field types are registered here with their components and metadata
 *
 * To add a new field type:
 * 1. Create the field component
 * 2. Create the config component (optional)
 * 3. Add an entry here
 * That's it! The field will automatically appear in choosers and work everywhere.
 */
export const fieldRegistry = {
  [FIELD_TYPES.TITLE]: {
    icon: "title",
    label: "Títol",
    component: FieldTitle,
    config: TitleConfig,
    allowInGroup: true,
  },
  [FIELD_TYPES.TEXT]: {
    icon: "text",
    label: "Paràgraf",
    component: FieldText,
    config: TextConfig,
    allowInGroup: true,
  },
  [FIELD_TYPES.INPUT_TEXT]: {
    icon: "input",
    label: "Camp de text",
    component: FieldInputText,
    config: InputTextConfig,
    allowInGroup: true,
  },
  [FIELD_TYPES.INPUT_NUMBER]: {
    icon: "inputnumber",
    label: "Camp numèric",
    component: FieldInputNumber,
    config: InputNumberConfig,
    allowInGroup: true,
  },
  [FIELD_TYPES.SELECT]: {
    icon: "select",
    label: "Selector",
    component: FieldSelect,
    config: SelectConfig,
    allowInGroup: true,
  },
  [FIELD_TYPES.SEPARATOR]: {
    icon: "separator",
    label: "Separador",
    component: FieldSeparator,
    config: null, // No config panel needed
    allowInGroup: true,
  },
  [FIELD_TYPES.GROUP]: {
    icon: "group",
    label: "Grup",
    component: FieldGroup,
    config: GroupConfig,
    allowInGroup: true,
  },
};

/**
 * Get the full field definition for a given field type
 * @param {string} fieldType - The field type string
 * @returns {Object|null} Field definition or null if not found
 */
export const getFieldDefinition = (fieldType) => {
  return fieldRegistry[fieldType] || null;
};

/**
 * Get the React component for rendering a field type
 * @param {string} fieldType - The field type string
 * @returns {React.Component|null} Field component or null if not found
 */
export const getFieldComponent = (fieldType) => {
  const def = getFieldDefinition(fieldType);
  return def?.component || null;
};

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
  return Object.entries(fieldRegistry)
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
  return Object.entries(fieldRegistry)
    .filter(([type, def]) => def.allowInGroup)
    .map(([type, def]) => ({
      type,
      icon: def.icon,
      label: def.label,
    }));
};
