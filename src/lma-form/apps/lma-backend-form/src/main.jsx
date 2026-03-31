import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { registerCustomFields, CustomHelpIconRenderer } from "lma-shared";
import { registerHelpIconRenderer } from "form-base";
import "form-editor/styles";

// Register custom fields before rendering
registerCustomFields();

// Register custom help icon renderer for client view
registerHelpIconRenderer(CustomHelpIconRenderer);

/**
 * Unified backend form application entry point
 * Combines form editor and client with version management
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
