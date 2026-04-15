import { StandardPageConfig } from "./config/StandardPageConfig";

/**
 * Page type constants
 */
export const PAGE_TYPES = {
  STANDARD: "standard",
};

/**
 * Internal page registry (mutable)
 * Use registration API to add custom page types
 */
let _pageRegistry = {};

/**
 * Initialize built-in page types
 */
const initializeBuiltInPages = () => {
  _pageRegistry = {
    [PAGE_TYPES.STANDARD]: {
      label: "Pàgina estàndard",
      config: StandardPageConfig,
      renderer: null, // Will use default StandardPageClient
    },
  };
};

/**
 * Register a new page type
 * @param {string} type - Unique page type identifier
 * @param {Object} definition - Page definition
 * @param {string} definition.label - Display label
 * @param {React.Component} [definition.config] - Config panel component (optional)
 * @param {React.Component} [definition.renderer] - Page renderer component (optional)
 */
export const registerPage = (type, definition) => {
  if (!type || typeof type !== "string") {
    throw new Error("Page type must be a non-empty string");
  }

  _pageRegistry[type] = {
    label: definition.label || type,
    config: definition.config || null,
    renderer: definition.renderer || null,
  };
};

/**
 * Unregister a page type
 * @param {string} type - Page type to remove
 */
export const unregisterPage = (type) => {
  delete _pageRegistry[type];
};

/**
 * Check if a page type is registered
 * @param {string} type - Page type to check
 * @returns {boolean} True if page is registered
 */
export const isPageRegistered = (type) => {
  return !!_pageRegistry[type];
};

// Initialize built-in page types on module load
initializeBuiltInPages();

/**
 * Centralized page registry (for backward compatibility)
 * @deprecated Use registration API instead
 */
export const pageRegistry = _pageRegistry;

/**
 * Get the full page definition for a given page type
 * @param {string} pageType - The page type string
 * @returns {Object|null} Page definition or null if not found
 */
export const getPageDefinition = (pageType) => {
  return _pageRegistry[pageType] || null;
};

/**
 * Get the config panel component for a page type
 * @param {string} pageType - The page type string
 * @returns {React.Component|null} Config component or null if not available
 */
export const getPageConfig = (pageType) => {
  const def = getPageDefinition(pageType);
  return def?.config || null;
};

/**
 * Get the renderer component for a page type
 * @param {string} pageType - The page type string
 * @returns {React.Component|null} Renderer component or null if not available
 */
export const getPageRenderer = (pageType) => {
  const def = getPageDefinition(pageType);
  return def?.renderer || null;
};

/**
 * Get all page types for the selector
 * @returns {Array} Array of page definitions with type and label
 */
export const getPageTypes = () => {
  return Object.entries(_pageRegistry).map(([type, def]) => ({
    type,
    label: def.label,
  }));
};
