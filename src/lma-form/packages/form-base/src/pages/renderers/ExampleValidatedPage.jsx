/**
 * ExampleValidatedPage - Example page renderer with validation
 *
 * This is an example showing how to create a page with validation.
 * Pages can define a static `validate` function that will be called
 * before allowing navigation to the next page.
 */
export function ExampleValidatedPage({ page, pageIndex }) {
  // This is just an example renderer - in practice, you'd use StandardPageClient
  // or create your own custom renderer
  return (
    <div className="validated-page">
      <h2>{page.name || "Validated Page"}</h2>
      {/* Render your fields here */}
    </div>
  );
}

/**
 * Validation function for this page type
 * This static function is called before allowing navigation away from the page
 *
 * NOTE: If you don't define a validate function, the default behavior is to
 * validate all fields marked with the "Required" config element, respecting
 * their conditional visibility.
 *
 * @param {Object} currentState - The current page state from _current
 * @param {Object} page - The page configuration object
 * @returns {Object} Validation result { isValid: boolean, errors: Array }
 *
 * @example
 * // Example 1: Use the default required field validation
 * import { validateRequiredFields } from "form-client";
 *
 * ExampleValidatedPage.validate = (currentState, page) => {
 *   return validateRequiredFields(page, currentState);
 * };
 *
 * @example
 * // Example 2: Custom validation logic
 * ExampleValidatedPage.validate = (currentState, page) => {
 *   const errors = [];
 *
 *   if (!currentState.email) {
 *     errors.push("Email is required");
 *   } else if (!currentState.email.includes("@")) {
 *     errors.push("Email must be valid");
 *   }
 *
 *   if (!currentState.age || currentState.age < 18) {
 *     errors.push("You must be 18 or older");
 *   }
 *
 *   return {
 *     isValid: errors.length === 0,
 *     errors
 *   };
 * };
 *
 * @example
 * // Example 3: Combine default validation with custom rules
 * import { validateRequiredFields } from "form-client";
 *
 * ExampleValidatedPage.validate = (currentState, page) => {
 *   // First, validate required fields
 *   const requiredValidation = validateRequiredFields(page, currentState);
 *
 *   // Then add custom validation
 *   const errors = [...requiredValidation.errors];
 *
 *   if (currentState.email && !currentState.email.includes("@")) {
 *     errors.push("Email must be valid");
 *   }
 *
 *   if (currentState.password && currentState.password.length < 8) {
 *     errors.push("Password must be at least 8 characters");
 *   }
 *
 *   return {
 *     isValid: errors.length === 0,
 *     errors,
 *   };
 * };
 */
// This page doesn't define a validate function, so it will use the default
// validateRequiredFields() behavior automatically
