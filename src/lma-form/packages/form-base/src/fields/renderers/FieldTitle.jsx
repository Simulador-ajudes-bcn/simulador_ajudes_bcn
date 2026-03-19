import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldTitle({ field }) {
  const Tag = field.level || "h2";
  const fieldProps = getFieldProps(field);

  return (
    <Tag {...fieldProps}>
      <RenderedText
        text={field.text?.text}
        mode={field.text?.mode}
        fallback="Títol"
      />
    </Tag>
  );
}
