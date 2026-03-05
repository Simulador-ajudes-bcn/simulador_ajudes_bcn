import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FormEditor } from "./editor/FormEditor";
import { GlobalStateProvider } from "./state/context";

/**
 * El component principal, mostra l'editor en l'element root.
 */
createRoot(document.getElementById("root")).render(
  <GlobalStateProvider>
    <FormEditor />
  </GlobalStateProvider>,
);
