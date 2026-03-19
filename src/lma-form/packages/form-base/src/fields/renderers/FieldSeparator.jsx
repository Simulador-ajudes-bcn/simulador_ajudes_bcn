import { getFieldProps } from "../fieldUtils";

export function FieldSeparator({ field }) {
  const fieldProps = getFieldProps(field);

  return <hr {...fieldProps} />;
}
