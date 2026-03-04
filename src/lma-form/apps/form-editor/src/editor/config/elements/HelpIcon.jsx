import { Text } from "../../components/Text";

export function HelpIcon({ title, text }) {
  return (
    <div>
      <Text label="Title" text={title} />
      <Text label="Text" text={text} />
    </div>
  );
}
