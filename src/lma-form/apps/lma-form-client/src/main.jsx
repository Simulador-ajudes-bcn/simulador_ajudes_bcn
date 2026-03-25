import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { registerCustomFields } from "lma-shared";
import { registerHelpIconRenderer } from "form-base";
import { CustomHelpIconRenderer } from "./CustomHelpIconRenderer";
import "./index.css";

// Register custom fields before rendering
registerCustomFields();

// Register custom help icon renderer
registerHelpIconRenderer(CustomHelpIconRenderer);

/**
 * Main entry point for the form client application
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
