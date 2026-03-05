import { Text } from "../../components/Text";

export function HelpIcon({ title, text, onChange }) {
  const handleTitleChange = (e) => {
    onChange({ title: e.target.value, text });
  };

  const handleTextChange = (e) => {
    onChange({ title, text: e.target.value });
  };

  return (
    <div>
      <Text
        label="Title"
        text={title || ""}
        handleTextChange={handleTitleChange}
      />
      <Text
        label="Text"
        text={text || ""}
        handleTextChange={handleTextChange}
      />
    </div>
  );
}
