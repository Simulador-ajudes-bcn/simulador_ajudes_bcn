import { RenderedText } from "../../components/RenderedText";

export function FieldText({ field }) {
  return (
    <div>
      <RenderedText
        text={field.text?.text}
        mode={field.text?.mode}
        fallback="Text"
      />
    </div>
  );
}
