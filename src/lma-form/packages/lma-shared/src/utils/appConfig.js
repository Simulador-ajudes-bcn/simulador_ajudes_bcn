/**
 * Utility to read app configuration from dataset attributes on #root element
 * Used by all form applications (client, editor, backend-form)
 *
 * @param {Object} fallbacks - Optional fallback values from env variables
 * @returns {Object} App configuration object
 */
export function getAppConfigFromDataset(fallbacks = {}) {
  const rootElement = document.getElementById("root");

  return {
    formBackendUrl:
      rootElement?.dataset?.formbackendurl ||
      fallbacks.formBackendUrl ||
      undefined,
    i18nBackendUrl:
      rootElement?.dataset?.i18nbackendurl ||
      fallbacks.i18nBackendUrl ||
      undefined,
    simulationLoadUrl:
      rootElement?.dataset?.simulationloadurl ||
      fallbacks.simulationLoadUrl ||
      undefined,
    simulationCalculateUrl:
      rootElement?.dataset?.simulationcalculateurl ||
      fallbacks.simulationLoadUrl ||
      undefined,
    simulationResultsUrl:
      rootElement?.dataset?.simulationrsultsurl ||
      fallbacks.simulationLoadUrl ||
      undefined,
    formWealthValuesUrl:
      rootElement?.dataset.formpatrimonyvaluesurl ||
      fallbacks.formWealthValuesUrl ||
      undefined,
    language: rootElement?.dataset.language || "ca"
  };
}

/**
 * Utility to get CSRF token from cookies
 * Required for POST requests in Django
 */
export function getCsrfToken() {
  const cookieValue = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrftoken="))
    ?.split("=")[1];
  return cookieValue || "";
}
