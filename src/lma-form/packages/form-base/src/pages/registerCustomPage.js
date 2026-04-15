import { registerPage } from "./pageRegistry";

/**
 * Register a custom page type with all required components
 *
 * @param {Object} options
 * @param {string} options.type - Unique page type identifier
 * @param {string} options.label - Display label for selector
 * @param {React.Component} [options.config] - Config panel component (optional)
 * @param {React.Component} [options.renderer] - Page renderer component (optional)
 *
 * @example
 * registerCustomPage({
 *   type: 'wizard',
 *   label: 'Pàgina amb assistent',
 *   config: WizardPageConfig,
 *   renderer: WizardPageClient,
 * });
 */
export const registerCustomPage = ({ type, label, config, renderer }) => {
  // Validate required params
  if (!type) {
    throw new Error("Page type is required");
  }
  if (!label) {
    throw new Error("Page label is required");
  }

  // Register page
  registerPage(type, {
    label,
    config,
    renderer,
  });
};
