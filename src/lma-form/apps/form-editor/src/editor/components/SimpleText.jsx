export function SimpleText({ label, value, placeholder, onChange }) {
  return (
    <label>
      {label}
      <input
        type="text"
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  );
}
