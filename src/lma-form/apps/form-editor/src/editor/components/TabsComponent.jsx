import { useState } from "react";

export function TabsComponent({ tabs, activeTab: controlledActiveTab, onTabChange }) {
  const [internalActiveTab, setInternalActiveTab] = useState(0);

  const isControlled = controlledActiveTab !== undefined;
  const activeTab = isControlled ? controlledActiveTab : internalActiveTab;

  const handleTabClick = (index) => {
    if (isControlled && onTabChange) {
      onTabChange(index);
    } else {
      setInternalActiveTab(index);
    }
  };

  return (
    <div className="tabs">
      <ul className="tabs-header">
        {tabs.map((tab, index) => (
          <li
            key={index}
            className={activeTab === index ? "active" : ""}
            onClick={() => handleTabClick(index)}
          >
            {tab.label}
          </li>
        ))}
      </ul>
      <div className="tabs-content">{tabs[activeTab].content}</div>
    </div>
  );
}
