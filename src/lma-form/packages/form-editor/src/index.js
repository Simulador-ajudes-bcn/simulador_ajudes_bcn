// Main component (most common use case)
export { FormEditor } from "./editor/FormEditor";

// Re-export custom field registration from form-base for convenience
export { registerCustomField } from "form-base";

// Optional: Export all editor modules for advanced use cases
export * from "./editor";
export * from "./state";
export * from "./shared";
