export function FieldTitle({ field }) {
  const Tag = field.level || "h2";
  const text = field.text || "Títol";
  return <Tag>{text}</Tag>;
}
