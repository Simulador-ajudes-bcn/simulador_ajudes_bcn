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
 * @param {Object} currentState - The current page state from _current
 * @param {Object} page - The page configuration object
 * @returns {Object} Validation result { isValid: boolean, errors: Array }
 *
 * @example
 * // Example 1: Require a field to be filled
 * ExampleValidatedPage.validate = (currentState, page) => {
 *   if (!currentState.email) {
 *     return {
 *       isValid: false,
 *       errors: ["Email is required"]
 *     };
 *   }
 *   return { isValid: true, errors: [] };
 * };
 *
 * @example
 * // Example 2: Multiple field validations
 * ExampleValidatedPage.validate = (currentState, page) => {
 *   const errors = [];
 *
 *   if (!currentState.name) {
 *     errors.push("Name is required");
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
 */
ExampleValidatedPage.validate = (currentState, page) => {
  const errors = [];

  // Example validation: check if required fields are filled
  // You would customize this based on your page's requirements
  const requiredFields = page.requiredFields || [];

  requiredFields.forEach((fieldName) => {
    if (!currentState[fieldName]) {
      errors.push(`${fieldName} is required`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};
