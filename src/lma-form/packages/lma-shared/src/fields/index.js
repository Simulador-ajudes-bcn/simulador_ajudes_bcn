import { registerCustomField } from "form-base";
import { EmailField } from "./EmailField";
import { EmailFieldConfig } from "./EmailFieldConfig";
import { NominalsField } from "./NominalsField";
import { NominalsFieldConfig } from "./NominalsFieldConfig";
import { PatrimonyValuesField } from "./PatrimonyValuesField";
import { PatrimonyValuesFieldConfig } from "./PatrimonyValuesFieldConfig";

/**
 * Email icon SVG
 * Icon from https://lucide.dev/
 */
const emailIconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect width="20" height="16" x="2" y="4" rx="2"/>
  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
</svg>
`;

/**
 * Nominals icon SVG - User with checkmark (legal age)
 * Icon from https://lucide.dev/
 */
const nominalsIconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
  <circle cx="9" cy="7" r="4"/>
  <polyline points="16 11 18 13 22 9"/>
</svg>
`;

/**
 * Patrimony icon SVG - Landmark building
 * Icon from https://lucide.dev/
 */
const patrimonyIconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10 18v-7"/>
  <path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/>
  <path d="M14 18v-7"/>
  <path d="M18 18v-7"/>
  <path d="M3 22h18"/>
  <path d="M6 18v-7"/>
</svg>
`;

/**
 * Register all custom fields
 * This function should be called before the app renders
 * in both form-editor and form-client
 */
export function registerCustomFields() {
  registerCustomField({
    type: "email",
    label: "Email",
    icon: "email",
    iconSvg: emailIconSvg,
    renderer: EmailField,
    config: EmailFieldConfig,
    allowInGroup: true,
  });

  registerCustomField({
    type: "nominals",
    label: "Nominals",
    icon: "user-check",
    iconSvg: nominalsIconSvg,
    renderer: NominalsField,
    config: NominalsFieldConfig,
    allowInGroup: true,
  });

  registerCustomField({
    type: "patrimony_values",
    label: "Valors Patrimonials",
    icon: "landmark",
    iconSvg: patrimonyIconSvg,
    renderer: PatrimonyValuesField,
    config: PatrimonyValuesFieldConfig,
    allowInGroup: true,
  });
}
