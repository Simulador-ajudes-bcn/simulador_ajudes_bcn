import { TabsComponent } from "./TabsComponent";
import { Icon } from "../../shared/icons";

export function TextComponent({
  label,
  text,
  placeholder,
  handleTextChange,
  mode,
  onModeChange,
}) {
  const tabs = [
    {
      label: label,
      content: (
        <label>
          {label}
          <input
            type="text"
            value={text}
            onChange={handleTextChange}
            placeholder={placeholder}
          />
        </label>
      ),
    },
    {
      label: "i18n",
      content: (
        <label>
          Clau d'idioma
          <div>
            <input type="text" placeholder="Text2" />
            <button aria-label="Search">
              <Icon name="search" />
            </button>
          </div>
        </label>
      ),
    },
  ];

  return (
    <TabsComponent tabs={tabs} activeTab={mode} onTabChange={onModeChange} />
  );
}
