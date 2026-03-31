import { Text } from "../../components/Text";
import { I18N } from "../../constants";

export function HelpIcon({ title, titleMode, body, bodyMode, onChange }) {
  const handleTitleChange = (e) => {
    onChange({
      title: e.target.value,
      titleMode: titleMode ?? I18N,
      body,
      bodyMode: bodyMode ?? I18N,
    });
  };

  const handleTitleModeChange = (newMode) => {
    onChange({
      title,
      titleMode: newMode,
      body,
      bodyMode: bodyMode ?? I18N,
    });
  };

  const handleBodyChange = (e) => {
    onChange({
      title,
      titleMode: titleMode ?? I18N,
      body: e.target.value,
      bodyMode: bodyMode ?? I18N,
    });
  };

  const handleBodyModeChange = (newMode) => {
    onChange({
      title,
      titleMode: titleMode ?? I18N,
      body,
      bodyMode: newMode,
    });
  };

  return (
    <div>
      <Text
        label="Títol"
        text={title || ""}
        handleTextChange={handleTitleChange}
        mode={titleMode ?? I18N}
        onModeChange={handleTitleModeChange}
      />
      <Text
        label="Text"
        text={body || ""}
        handleTextChange={handleBodyChange}
        mode={bodyMode ?? I18N}
        onModeChange={handleBodyModeChange}
      />
    </div>
  );
}
