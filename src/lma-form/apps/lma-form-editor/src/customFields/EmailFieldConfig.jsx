import { Text } from "form-base";

/**
 * Email field config panel
 * Allows configuring placeholder and default value
 */
export function EmailFieldConfig({ field, fieldIndex, onFieldChange }) {
  const handlePlaceholderChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      placeholder: e.target.value,
      config: field.config || [],
    });
  };

  const handleDefaultValueChange = (e) => {
    onFieldChange(fieldIndex, {
      ...field,
      defaultValue: e.target.value,
      config: field.config || [],
    });
  };

  return (
    <div>
      <div style={{ marginBottom: "12px" }}>
        <Text label="Placeholder" />
        <input
          type="text"
          value={field.placeholder || ""}
          onChange={handlePlaceholderChange}
          placeholder="Enter placeholder text"
          style={{
            width: "100%",
            padding: "6px",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
      </div>
      <div>
        <Text label="Default Value" />
        <input
          type="email"
          value={field.defaultValue || ""}
          onChange={handleDefaultValueChange}
          placeholder="Enter default email"
          style={{
            width: "100%",
            padding: "6px",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />
      </div>
    </div>
  );
}
