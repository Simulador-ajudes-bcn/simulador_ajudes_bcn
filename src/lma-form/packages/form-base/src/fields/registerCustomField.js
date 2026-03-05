import { registerField } from "./fieldRegistry";
import { registerIcon } from "../components/Icon";

/**
 * Register a custom field type with all required components
 *
 * @param {Object} options
 * @param {string} options.type - Unique field type identifier
 * @param {string} options.label - Display label for chooser
 * @param {string} options.icon - Icon name
 * @param {string} [options.iconSvg] - SVG content for icon (if new icon)
 * @param {React.Component} options.component - Field renderer component
 * @param {React.Component} [options.config] - Config panel component (optional)
 * @param {boolean} [options.allowInGroup=true] - Can field be used in groups
 *
 * @example
 * registerCustomField({
 *   type: 'rating',
 *   label: 'Rating',
 *   icon: 'rating',
 *   iconSvg: '<svg>...</svg>',
 *   component: MyRatingField,
 *   config: MyRatingConfig,
 *   allowInGroup: true,
 * });
 */
export const registerCustomField = ({
  type,
  label,
  icon,
  iconSvg,
  component,
  config,
  allowInGroup = true,
}) => {
  // Validate required params
  if (!type) {
    throw new Error("Field type is required");
  }
  if (!label) {
    throw new Error("Field label is required");
  }
  if (!icon) {
    throw new Error("Field icon name is required");
  }
  if (!component) {
    throw new Error("Field component is required");
  }

  // Register icon if SVG provided
  if (iconSvg) {
    registerIcon(icon, iconSvg);
  }

  // Register field
  registerField(type, {
    icon,
    label,
    component,
    config,
    allowInGroup,
  });
};
