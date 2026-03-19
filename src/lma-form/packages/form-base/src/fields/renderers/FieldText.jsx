import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldText({ field }) {
  const fieldProps = getFieldProps(field);

  return (
    <div {...fieldProps}>
      <RenderedText
        text={field.text?.text}
        mode={field.text?.mode}
        fallback="Text"
      />
    </div>
  );
}
