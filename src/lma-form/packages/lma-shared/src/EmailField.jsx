import React from "react";

/**
 * Email field component - renders an email input
 * This is an example custom field to demonstrate extensibility
 */
export function EmailField({ field }) {
  const placeholder = field.placeholder || "Enter email";
  const defaultValue = field.defaultValue || "";

  return (
    <div className="email-field">
      <input
        type="email"
        placeholder={placeholder}
        defaultValue={defaultValue}
        style={{
          width: "100%",
          padding: "8px",
          border: "1px solid #ccc",
          borderRadius: "4px",
        }}
      />
    </div>
  );
}
