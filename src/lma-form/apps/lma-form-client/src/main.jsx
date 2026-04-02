import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { registerCustomFields, CustomHelpIconRenderer } from "lma-shared";
import { registerHelpIconRenderer } from "form-base";
import "./index.css";

// Register custom fields before rendering
registerCustomFields();

// Extract identifier from URL hash if it matches /#/simulacio/<identifier>
const hash = window.location.hash;
const simulacioMatch = hash.match(/^#\/simulacio\/([a-zA-Z0-9]+)$/);
const identifier = (simulacioMatch) ? simulacioMatch[1] : null;

// Register custom help icon renderer
registerHelpIconRenderer(CustomHelpIconRenderer);

/**
 * Main entry point for the form client application
* Example: const currentConfig = { 0: { name: "John", age: 30 }, 1: { email: "john@example.com" } };
 * <App initialFormState={currentConfig} />
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App simulationIdentifier={identifier} />
  </StrictMode>,
);
