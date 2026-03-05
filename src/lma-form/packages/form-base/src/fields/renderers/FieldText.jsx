export function FieldText({ field }) {
  const text = field.text?.text;
  return <div>{text || "Text"}</div>;
}
