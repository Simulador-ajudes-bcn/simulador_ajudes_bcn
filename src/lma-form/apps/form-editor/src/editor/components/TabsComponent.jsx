import { useState } from "react";

export function TabsComponent({ tabs }) {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="tabs">
      <ul className="tabs-header">
        {tabs.map((tab, index) => (
          <li
            key={index}
            className={activeTab === index ? "active" : ""}
            onClick={() => setActiveTab(index)}
          >
            {tab.label}
          </li>
        ))}
      </ul>
      <div className="tabs-content">{tabs[activeTab].content}</div>
    </div>
  );
}
