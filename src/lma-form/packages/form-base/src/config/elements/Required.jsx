import { Text } from "../../components/Text";
import { RAW } from "../../constants";

export function Required({ message, messageMode, onChange }) {
  const handleMessageChange = (e) => {
    onChange({ message: e.target.value, messageMode });
  };

  const handleMessageModeChange = (newMode) => {
    onChange({ message, messageMode: newMode });
  };

  return (
    <div>
      <Text
        label="Missatge de validació"
        text={message || ""}
        handleTextChange={handleMessageChange}
        mode={messageMode ?? RAW}
        onModeChange={handleMessageModeChange}
      />
    </div>
  );
}
