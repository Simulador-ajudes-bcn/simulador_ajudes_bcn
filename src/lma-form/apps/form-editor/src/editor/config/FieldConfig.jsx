import { TitleConfig } from "./fields/TitleConfig";
import { TextConfig } from "./fields/TextConfig";
import { InputTextConfig } from "./fields/InputTextConfig";
import { InputNumberConfig } from "./fields/InputNumberConfig";
import { SelectConfig } from "./fields/SelectConfig";
import { GroupConfig } from "./fields/GroupConfig";
import { FieldConfigContainer } from "./FieldConfigContainer";

function NotImplemented({ field }) {
  return <p>Camp «{field.type}»: not implemented</p>;
}

const fieldConfigs = {
  title: TitleConfig,
  text: TextConfig,
  "input-text": InputTextConfig,
  "input-number": InputNumberConfig,
  select: SelectConfig,
  group: GroupConfig,
};

export function FieldConfig({ field, fieldIndex }) {
  const Component = fieldConfigs[field.type] || NotImplemented;
  return (
    <FieldConfigContainer field={field} fieldIndex={fieldIndex}>
      <Component field={field} fieldIndex={fieldIndex} />
    </FieldConfigContainer>
  );
}
