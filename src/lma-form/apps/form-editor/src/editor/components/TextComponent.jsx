export function TextComponent({ label, text, placeholder, handleTextChange }) {
  return (
    <label>
      {label}
      <input
        type="text"
        value={text}
        onChange={handleTextChange}
        placeholder={placeholder}
      />
    </label>
  );
}
