import { Text } from "../../components/Text";
import { RAW } from "../../constants";

export function HelpIcon({ title, titleMode, body, bodyMode, onChange }) {
  const handleTitleChange = (e) => {
    onChange({ title: e.target.value, titleMode, body, bodyMode });
  };

  const handleTitleModeChange = (newMode) => {
    onChange({ title, titleMode: newMode, body, bodyMode });
  };

  const handleBodyChange = (e) => {
    onChange({ title, titleMode, body: e.target.value, bodyMode });
  };

  const handleBodyModeChange = (newMode) => {
    onChange({ title, titleMode, body, bodyMode: newMode });
  };

  return (
    <div>
      <Text
        label="Títol"
        text={title || ""}
        handleTextChange={handleTitleChange}
        mode={titleMode ?? RAW}
        onModeChange={handleTitleModeChange}
      />
      <Text
        label="Text"
        text={body || ""}
        handleTextChange={handleBodyChange}
        mode={bodyMode ?? RAW}
        onModeChange={handleBodyModeChange}
      />
    </div>
  );
}
