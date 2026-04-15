import { registerCustomPage, StandardPageConfig } from "form-base";
import { PeoplePageClient } from "./PeoplePageClient";
import { FamilyPageClient } from "./FamilyPageClient";

/**
 * Register all custom page types
 * This function should be called before the app renders
 * in both form-editor and form-client
 */
export function registerCustomPages() {
  // Register People page type
  registerCustomPage({
    type: "people",
    label: "Pàgina de persones",
    config: StandardPageConfig, // Uses the same config as standard pages
    renderer: PeoplePageClient, // Custom renderer for people pages
  });

  // Register Family page type
  registerCustomPage({
    type: "family",
    label: "Pàgina de família",
    config: StandardPageConfig, // Uses the same config as standard pages
    renderer: FamilyPageClient, // Custom renderer for family pages
  });
}
