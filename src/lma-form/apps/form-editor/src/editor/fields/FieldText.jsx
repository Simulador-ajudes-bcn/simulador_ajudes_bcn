export function FieldText({ field }) {
  const text = field.text || "Text";
  return <div>{text}</div>;
}
