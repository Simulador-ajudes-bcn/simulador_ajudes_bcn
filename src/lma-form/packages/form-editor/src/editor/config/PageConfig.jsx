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
  const [editVerboseName, setEditVerboseName] = useState(
    page?.verbose_name || page?.name || "",
  );

  if (!page) return <></>;

  const pageTypes = getPageTypes();
  const currentPageType = page.type || "standard";

  // Get the config component for the current page type
  const PageConfigComponent = getPageConfig(currentPageType);

  // Support legacy pages that only have 'name' field
  const verboseName = page.verbose_name || page.name || "";
  const slugName = page.name || "";

  const handleEditClick = () => {
    setEditVerboseName(verboseName);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editVerboseName.trim()) {
      updateCurrentPageName(editVerboseName.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditVerboseName(verboseName);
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
              value={editVerboseName}
              onChange={(e) => setEditVerboseName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          ) : (
            <h2>{verboseName}</h2>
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
          Nom (slug)
          <input type="text" value={slugName} readOnly disabled />
        </label>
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
