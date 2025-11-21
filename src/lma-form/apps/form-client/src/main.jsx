import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Counter } from "form-base";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Counter />
  </StrictMode>,
);
