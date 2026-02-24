import { TitleConfig } from "./fields/TitleConfig";
import { TextConfig } from "./fields/TextConfig";
import { InputTextConfig } from "./fields/InputTextConfig";

function NotImplemented({ field }) {
  return <p>Camp «{field.type}»: not implemented</p>;
}

const fieldConfigs = {
  title: TitleConfig,
  text: TextConfig,
  "input-text": InputTextConfig,
};

export function FieldConfig({ field, fieldIndex }) {
  const Component = fieldConfigs[field.type] || NotImplemented;
  return <Component field={field} fieldIndex={fieldIndex} />;
}
