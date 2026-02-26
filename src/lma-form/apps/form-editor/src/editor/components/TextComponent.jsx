import { TabsComponent } from "./TabsComponent";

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
          <input type="text" placeholder="Text2" />
        </label>
      ),
    },
  ];

  return (
    <TabsComponent tabs={tabs} activeTab={mode} onTabChange={onModeChange} />
  );
}
