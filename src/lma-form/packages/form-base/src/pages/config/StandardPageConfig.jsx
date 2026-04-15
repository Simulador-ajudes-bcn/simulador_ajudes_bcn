import { InputPairs } from "../../components";

/**
 * Standard page configuration component
 * Provides CSS classes and custom pairs configuration
 */
export function StandardPageConfig({ page, updateCurrentPage }) {
  const handleCssClassesChange = (e) => {
    updateCurrentPage({ css_classes: e.target.value });
  };

  const handlePairsChange = (newPairs) => {
    updateCurrentPage({ customPairs: newPairs });
  };

  return (
    <>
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
    </>
  );
}
