import { useState } from "react";
import { usePages } from "../hooks/pages";
import { Icon, InputPairs } from "form-base";

export function PageConfig({ page }) {
  const { removeCurrentPage, updateCurrentPageName, updateCurrentPage } =
    usePages();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(page?.name || "");

  if (!page) return <></>;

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

  const handleCssClassesChange = (e) => {
    updateCurrentPage({ css_classes: e.target.value });
  };

  const handlePairsChange = (newPairs) => {
    updateCurrentPage({ customPairs: newPairs });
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
          Classes CSS
          <input
            type="text"
            value={page.css_classes || ""}
            onChange={handleCssClassesChange}
            placeholder="Classes CSS separades per espais"
          />
        </label>
        <h4>Configuració de paràmetres</h4>
        <InputPairs
          label="Parells personalitzats"
          value={page.customPairs || []}
          onChange={handlePairsChange}
        />
      </div>
    </>
  );
}
