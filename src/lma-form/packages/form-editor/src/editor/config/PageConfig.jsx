import { useState } from "react";
import { usePages } from "../hooks/pages";
import {
  Icon,
  getPageTypes,
  getPageConfig,
  StandardPageConfig,
} from "form-base";

export function PageConfig({ page }) {
  const { removeCurrentPage, updateCurrentPageName, updateCurrentPage } =
    usePages();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(page?.name || "");

  if (!page) return <></>;

  const pageTypes = getPageTypes();
  const currentPageType = page.type || "standard";

  // Get the config component for the current page type
  const PageConfigComponent = getPageConfig(currentPageType);

  const handleEditClick = () => {
    setEditName(page.name);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editName.trim()) {
      updateCurrentPageName(editName.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditName(page.name);
      setIsEditing(false);
    }
  };

  const handleTypeChange = (e) => {
    updateCurrentPage({ type: e.target.value });
  };

  return (
    <>
      <div className="config-page-header">
        <div>
          {isEditing ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          ) : (
            <h2>{page.name}</h2>
          )}
          <button onClick={handleEditClick}>
            <Icon name="pencil" />
          </button>
        </div>
        <button onClick={removeCurrentPage}>
          <Icon name="trash" />
        </button>
      </div>
      <div className="config-page-content">
        <label>
          Tipus de pàgina
          <select value={currentPageType} onChange={handleTypeChange}>
            {pageTypes.map((pageType) => (
              <option key={pageType.type} value={pageType.type}>
                {pageType.label}
              </option>
            ))}
          </select>
        </label>
        {PageConfigComponent ? (
          <PageConfigComponent
            page={page}
            updateCurrentPage={updateCurrentPage}
          />
        ) : (
          <StandardPageConfig
            page={page}
            updateCurrentPage={updateCurrentPage}
          />
        )}
      </div>
    </>
  );
}
