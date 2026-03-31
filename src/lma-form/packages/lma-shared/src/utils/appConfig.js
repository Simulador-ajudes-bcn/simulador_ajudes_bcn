/**
 * Utility to read app configuration from dataset attributes on #root element
 * Used by all form applications (client, editor, backend-form)
 */
export function getAppConfigFromDataset() {
  const rootElement = document.getElementById("root");

  return {
    formBackendUrl: rootElement?.dataset?.formbackendurl || undefined,
    i18nBackendUrl: rootElement?.dataset?.i18nbackendurl || undefined,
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
