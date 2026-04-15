import { registerCustomField } from "form-base";
import { EmailField } from "./EmailField";
import { EmailFieldConfig } from "./EmailFieldConfig";
import { NominalsField } from "./NominalsField";
import { NominalsFieldConfig } from "./NominalsFieldConfig";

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
}
