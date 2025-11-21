import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FormEditor } from "./editor/FormEditor";
import { GlobalStateProvider } from "./state/context";

createRoot(document.getElementById("root")).render(
  <GlobalStateProvider>
    <FormEditor />
  </GlobalStateProvider>,
);
