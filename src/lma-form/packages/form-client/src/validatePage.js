import { getPageRenderer } from "form-base";
import { validateRequiredFields } from "./validateRequiredFields";

/**
 * Validate a page's current state
 * @param {Object} page - Page configuration object
 * @param {Object} currentState - Current page state from _current
 * @returns {Object} Validation result { isValid: boolean, errors: Array }
 *
 * @example
 * const result = validatePage(page, currentState);
 * if (!result.isValid) {
 *   console.error("Validation failed:", result.errors);
 * }
 */
export function validatePage(page, currentState) {
  const pageType = page.type || "standard";

  // Get the page renderer to check if it has a validate function
  const PageRenderer = getPageRenderer(pageType);

  // If the page renderer has a validate function, call it
  if (PageRenderer && typeof PageRenderer.validate === "function") {
    const validationResult = PageRenderer.validate(currentState, page);

    // Ensure the result has the expected structure
    return {
      isValid: validationResult.isValid !== false,
      errors: validationResult.errors || [],
    };
  }

  // If no custom validate function exists, use default required field validation
  return validateRequiredFields(page, currentState);
}
