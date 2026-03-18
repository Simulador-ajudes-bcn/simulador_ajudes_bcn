import { useState, useEffect } from "react";
import { Tabs } from "./Tabs";
import { Icon } from "form-base";
import { Modal } from "./Modal";
import { Table } from "./Table";

export function Text({
  label,
  text,
  placeholder,
  handleTextChange,
  mode,
  onModeChange,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [i18nKey, setI18nKey] = useState(text || "");

  // Sync i18nKey with text when text changes externally
  useEffect(() => {
    setI18nKey(text || "");
  }, [text]);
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
            <input
              type="text"
              placeholder="Selecciona una clau"
              value={i18nKey}
              onChange={(e) => {
                setI18nKey(e.target.value);
                handleTextChange(e);
              }}
            />
            <button
              aria-label="Search"
              onClick={() => setIsModalOpen(true)}
            >
              <Icon name="search" />
            </button>
          </div>
        </label>
      ),
    },
  ];

  // Sample data for the table - replace with actual data
  const tableHeaders = ["Clau", "Català", "Castellà", "Anglès"];
  const tableData = [
    ["key1", "Text en català", "Texto en castellano", "Text in English"],
    ["key2", "Exemple 1", "Ejemplo 1", "Example 1"],
    ["key3", "Exemple 2", "Ejemplo 2", "Example 2"],
  ];

  const handleRowClick = (row) => {
    // Set the key (first column) as the i18n key
    const key = row[0];
    setI18nKey(key);
    // Update the text attribute in state
    handleTextChange({ target: { value: key } });
    setIsModalOpen(false);
  };

  return (
    <>
      <Tabs tabs={tabs} activeTab={mode} onTabChange={onModeChange} />
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Cercar clau d'idioma"
      >
        <Table
          headers={tableHeaders}
          data={tableData}
          onRowClick={handleRowClick}
        />
      </Modal>
    </>
  );
}
