/**
 * Evaluates a single condition against the page state
 * @param {Object} condition - Condition object with variable, operator, and value
 * @param {Object} pageState - Current page state with field values
 * @returns {boolean} True if condition is met, false otherwise
 */
export function evaluateSingleCondition(condition, pageState) {
  const { variable, operator, value } = condition;

  // Get the variable value from page state
  const varValue = pageState[variable];

  switch (operator) {
    case "==":
      // If variable doesn't exist, it can't equal a value
      if (varValue === undefined) return false;
      return varValue === value;

    case "!=":
      // If variable doesn't exist, it's not equal to any value
      if (varValue === undefined) return false;
      return varValue !== value;

    case "<": {
      // If variable doesn't exist, comparison fails
      if (varValue === undefined) return false;
      const numVar = parseInt(varValue, 10);
      const numVal = parseInt(value, 10);
      return !isNaN(numVar) && !isNaN(numVal) && numVar < numVal;
    }

    case "<=": {
      // If variable doesn't exist, comparison fails
      if (varValue === undefined) return false;
      const numVar = parseInt(varValue, 10);
      const numVal = parseInt(value, 10);
      return !isNaN(numVar) && !isNaN(numVal) && numVar <= numVal;
    }

    case ">": {
      // If variable doesn't exist, comparison fails
      if (varValue === undefined) return false;
      const numVar = parseInt(varValue, 10);
      const numVal = parseInt(value, 10);
      return !isNaN(numVar) && !isNaN(numVal) && numVar > numVal;
    }

    case ">=": {
      // If variable doesn't exist, comparison fails
      if (varValue === undefined) return false;
      const numVar = parseInt(varValue, 10);
      const numVal = parseInt(value, 10);
      return !isNaN(numVar) && !isNaN(numVal) && numVar >= numVal;
    }

    case "true": {
      // If variable doesn't exist, it's not true
      if (varValue === undefined) return false;
      // Parse to boolean: "true", true, 1, "1" are truthy
      const boolVar =
        varValue === true ||
        varValue === "true" ||
        varValue === 1 ||
        varValue === "1";
      return boolVar === true;
    }

    case "false": {
      // If variable doesn't exist, it's not false
      if (varValue === undefined) return false;
      // Parse to boolean: "false", false, 0, "0" are falsy
      const boolVar =
        varValue === false ||
        varValue === "false" ||
        varValue === 0 ||
        varValue === "0";
      return boolVar === true;
    }

    case "empty":
      // Undefined (doesn't exist) is considered empty
      return varValue === undefined || varValue === null || varValue === "";

    case "not-empty":
      // Undefined (doesn't exist) is not "not-empty"
      return varValue !== undefined && varValue !== null && varValue !== "";

    default:
      console.warn(`[evaluateConditions] Unknown operator: ${operator}`);
      return false;
  }
}

/**
 * Evaluates option conditions (all conditions must be true - AND logic)
 * @param {Array} conditions - Array of condition objects
 * @param {Object} pageState - Current page state with field values
 * @returns {boolean} True if all conditions are met, false otherwise
 */
export function evaluateOptionConditions(conditions, pageState) {
  if (!conditions || conditions.length === 0) {
    return true; // No conditions, always show
  }

  // All conditions must be true (AND logic)
  return conditions.every((condition) =>
    evaluateSingleCondition(condition, pageState)
  );
}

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
