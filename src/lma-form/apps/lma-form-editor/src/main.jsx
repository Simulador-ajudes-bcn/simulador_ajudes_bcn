import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FormEditor } from "form-editor";
import { registerCustomFields } from "lma-shared";
import "form-editor/styles";

// Register custom fields before rendering
registerCustomFields();

/**
 * Standalone application entry point
 * FormEditor provides its own state management (GlobalStateProvider)
 */

// Read configuration from dataset attributes on #root element
const rootElement = document.getElementById("root");
const appConfig = {
  formBackendUrl: rootElement?.dataset?.formbackendurl || undefined,
  i18nBackendUrl: rootElement?.dataset?.i18nbackendurl || undefined,
};

createRoot(rootElement).render(<FormEditor appConfig={appConfig} />);
