import { getPageRenderer } from "form-base";

/**
 * Check if a page allows navigation to the next page
 * Called after validation passes
 *
 * @param {Object} page - Page configuration object
 * @param {Object} currentState - Current page state from _current
 * @returns {Object} Result { canContinue: boolean, applyStateChanges?: Object, error?: string }
 *
 * @example
 * const result = checkCanContinue(page, currentState);
 * if (!result.canContinue) {
 *   console.log("Cannot continue:", result.error);
 * }
 */
export function checkCanContinue(page, currentState) {
  const pageType = page.type || "standard";

  // Get the page renderer to check if it has a canIContinue function
  const PageRenderer = getPageRenderer(pageType);

  // If the page renderer has a canIContinue function, call it
  if (PageRenderer && typeof PageRenderer.canIContinue === "function") {
    return PageRenderer.canIContinue(currentState, page);
  }

  // If no custom canIContinue function exists, allow navigation by default
  return {
    canContinue: true,
  };
}
