import { useState, useEffect } from "react";
import { Tabs } from "./Tabs";
import { Icon } from "form-base";
import { Modal } from "./Modal";
import { Table } from "./Table";
import { useAppContext } from "../context/AppContext";

export function Text({
  label,
  text,
  placeholder,
  handleTextChange,
  mode,
  onModeChange,
}) {
  const appContext = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [i18nKey, setI18nKey] = useState(text || "");
  const [searchQuery, setSearchQuery] = useState("");

  // Sync i18nKey with text when text changes externally
  useEffect(() => {
    setI18nKey(text || "");
  }, [text]);

  // Normalize text for search (lowercase + remove accents)
  const normalizeText = (text) => {
    if (typeof text !== 'string') return '';
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };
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

  // Build table data from app context langs
  const tableHeaders = ["Clau", "Català", "Castellà", "Anglès"];
  const allTableData = appContext?.langs
    ? Object.entries(appContext.langs).map(([key, value]) => [
        key,
        value?.ca || "",
        value?.es || "",
        value?.en || "",
      ])
    : [];

  // Filter table data based on search query (search in cache)
  const tableData = searchQuery && appContext?.cache
    ? (() => {
        const normalizedQuery = normalizeText(searchQuery);
        // Find keys that match in the cache
        const matchingKeys = Object.entries(appContext.cache)
          .filter(([_, cacheValue]) => cacheValue.includes(normalizedQuery))
          .map(([key]) => key);
        // Filter table data by matching keys
        return allTableData.filter(([key]) => matchingKeys.includes(key));
      })()
    : allTableData;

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
        onClose={() => {
          setIsModalOpen(false);
          setSearchQuery("");
        }}
        title="Cercar clau d'idioma"
      >
        <div className="modal-search">
          <input
            type="text"
            placeholder="Cercar per clau..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>
        <Table
          headers={tableHeaders}
          data={tableData}
          onRowClick={handleRowClick}
        />
      </Modal>
    </>
  );
}
