import { evaluateFieldConditions } from "./evaluateConditions";

/**
 * Check if a field has a "required" config element
 * @param {Object} field - Field configuration
 * @returns {Object|null} Required config element or null
 */
function getRequiredConfig(field) {
  if (!field.config || !Array.isArray(field.config)) {
    return null;
  }

  const requiredElement = field.config.find(
    (element) => element.type === "required",
  );

  return requiredElement || null;
}

/**
 * Check if a field value is considered empty
 * @param {any} value - Field value
 * @returns {boolean} True if empty
 */
function isFieldEmpty(value) {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === "string" && value.trim() === "") {
    return true;
  }

  if (Array.isArray(value) && value.length === 0) {
    return true;
  }

  return false;
}

/**
 * Validate all required fields on a page
 * Respects field conditionals - only validates visible fields
 *
 * @param {Object} page - Page configuration with fields
 * @param {Object} currentState - Current page state from _current
 * @returns {Object} Validation result { isValid: boolean, errors: Array<{name, message}> }
 *
 * @example
 * const result = validateRequiredFields(page, currentState);
 * if (!result.isValid) {
 *   console.error("Validation failed:", result.errors);
 *   // errors = [{ name: "email", message: "Email is required" }]
 * }
 */
export function validateRequiredFields(page, currentState) {
  const errors = [];

  if (!page || !page.fields || !Array.isArray(page.fields)) {
    return { isValid: true, errors: [] };
  }

  page.fields.forEach((field) => {
    // Skip fields without names (can't have state)
    if (!field.name) {
      return;
    }

    // Check if field is visible based on conditions
    const isVisible = evaluateFieldConditions(field.config, currentState);

    // Only validate visible fields
    if (!isVisible) {
      return;
    }

    // Check if field is required
    const requiredConfig = getRequiredConfig(field);
    if (!requiredConfig) {
      return;
    }

    // Check if field has a value
    const value = currentState[field.name];
    if (isFieldEmpty(value)) {
      // Get custom validation message if provided
      const message =
        requiredConfig.props?.message || `El camp "${field.name}" és obligatori`;
      errors.push({
        name: field.name,
        message: message,
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}
