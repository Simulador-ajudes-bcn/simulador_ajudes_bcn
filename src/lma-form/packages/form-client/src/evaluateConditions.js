// Import from form-base
import { evaluateSingleCondition } from "form-base";

// Re-export for compatibility
export { evaluateSingleCondition };

/**
 * Evaluates field conditions based on config
 * @param {Array} configElements - Array of config elements from field.config
 * @param {Object} pageState - Current page state with field values
 * @returns {boolean} True if field should be rendered, false otherwise
 *
 * Logic:
 * - No conditions = always render (return true)
 * - Multiple condition groups (different config elements) = OR between them
 * - Within one condition group (rows) = AND between them
 */
export function evaluateFieldConditions(configElements, pageState) {
  if (!configElements || configElements.length === 0) {
    return true; // No conditions, always render
  }

  // Find all condition config elements
  const conditionConfigs = configElements.filter(
    (element) => element.type === "conditions"
  );

  if (conditionConfigs.length === 0) {
    return true; // No condition configs, always render
  }

  // OR between different condition groups
  return conditionConfigs.some((conditionConfig) => {
    const conditions = conditionConfig.props?.conditions || [];

    if (conditions.length === 0) {
      return true; // Empty conditions list = always true
    }

    // AND between all conditions in this group
    return conditions.every((condition) =>
      evaluateSingleCondition(condition, pageState)
    );
  });
}
