import { TitleConfig } from "./TitleConfig";

function NotImplemented({ field }) {
  return <p>Camp «{field.type}»: not implemented</p>;
}

const fieldConfigs = {
  title: TitleConfig,
  text: NotImplemented,
  "input-text": NotImplemented,
};

export function FieldConfig({ field, fieldIndex }) {
  const Component = fieldConfigs[field.type] || NotImplemented;
  return <Component field={field} fieldIndex={fieldIndex} />;
}
