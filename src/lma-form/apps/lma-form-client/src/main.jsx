import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import {
  registerCustomFields,
  registerCustomPages,
  CustomHelpIconRenderer,
  getSimulationIdentifier,
} from "lma-shared";
import { registerHelpIconRenderer } from "form-base";
import "./index.css";

// Register custom fields and pages before rendering
registerCustomFields();
registerCustomPages();

// Extract identifier from URL hash if it matches /#/simulacio/<identifier>
const identifier = getSimulationIdentifier();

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
