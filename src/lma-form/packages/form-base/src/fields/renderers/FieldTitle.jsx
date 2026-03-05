export function FieldTitle({ field }) {
  const Tag = field.level || "h2";
  const text = field.text?.text;
  return <Tag>{text || "Títol"}</Tag>;
}
