import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FormEditor } from "form-editor";
import { registerCustomFields } from "./customFields";
import "form-editor/styles";

// Register custom fields before rendering
registerCustomFields();

/**
 * Standalone application entry point
 * FormEditor provides its own state management (GlobalStateProvider)
 */
createRoot(document.getElementById("root")).render(<FormEditor />);
