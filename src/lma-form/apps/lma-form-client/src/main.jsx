import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { registerCustomFields } from "lma-shared";
import "./index.css";

// Register custom fields before rendering
registerCustomFields();
/**
 * Main entry point for the form client application
 */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
