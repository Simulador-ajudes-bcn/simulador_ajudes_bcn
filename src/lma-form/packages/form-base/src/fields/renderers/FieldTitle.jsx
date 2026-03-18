import { RenderedText } from "../../components/RenderedText";

export function FieldTitle({ field }) {
  const Tag = field.level || "h2";
  return (
    <Tag>
      <RenderedText
        text={field.text?.text}
        mode={field.text?.mode}
        fallback="Títol"
      />
    </Tag>
  );
}
