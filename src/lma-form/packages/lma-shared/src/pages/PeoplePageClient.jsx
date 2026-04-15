import { useState, useEffect } from "react";
import { StandardPageClient, validateRequiredFields, useFormState } from "form-client";

/**
 * PeoplePageClient - Custom page renderer for people-related forms
 *
 * This page shows a list of people based on unitat-familiar.num_persones
 * and allows editing each person individually.
 *
 * Modes:
 * - List mode: Shows list of all people (always validates)
 * - Form mode: Shows form for specific person (validates like normal form)
 */
export function PeoplePageClient({ page, pageIndex }) {
  const { getAllValues, getCurrentPageValues, setCurrentFieldValue } = useFormState();

  // Get current page values
  const currentPageValues = getCurrentPageValues();

  // Initialize local state from form state (or defaults)
  const [mode, setMode] = useState(currentPageValues._mode || "list");
  const [currentPersonIndex, setCurrentPersonIndex] = useState(currentPageValues._currentPersonIndex ?? null);

  // Get the number of people from the family unit page
  const allValues = getAllValues();
  const numPeople = allValues["unitat-familiar"]?.num_persones || 0;

  // Sync local state with form state when it changes
  useEffect(() => {
    const formMode = currentPageValues._mode || "list";
    const formPersonIndex = currentPageValues._currentPersonIndex ?? null;

    console.log("[PeoplePageClient] useEffect - formMode:", formMode, "localMode:", mode, "formPersonIndex:", formPersonIndex, "localPersonIndex:", currentPersonIndex);

    if (formMode !== mode) {
      console.log("[PeoplePageClient] Syncing mode from form state:", formMode);
      setMode(formMode);
    }
    if (formPersonIndex !== currentPersonIndex) {
      console.log("[PeoplePageClient] Syncing person index from form state:", formPersonIndex);
      setCurrentPersonIndex(formPersonIndex);
    }
  }, [currentPageValues._mode, currentPageValues._currentPersonIndex, mode, currentPersonIndex]);

  // Initialize people data structure if needed
  useEffect(() => {
    if (numPeople > 0 && !currentPageValues._people) {
      // Initialize empty people array
      const people = Array.from({ length: numPeople }, (_, i) => ({
        index: i,
        data: {},
      }));
      setCurrentFieldValue("_people", people);
    }
  }, [numPeople, currentPageValues._people, setCurrentFieldValue]);

  // Get people data
  const people = currentPageValues._people || [];

  console.log("[PeoplePageClient] Rendering - mode:", mode, "currentPersonIndex:", currentPersonIndex, "currentPageValues:", currentPageValues);

  // Handle selecting a person to edit
  const handleSelectPerson = (personIndex) => {
    console.log("[PeoplePageClient] Selecting person:", personIndex);

    // Store mode in state FIRST so validation can access it
    setCurrentFieldValue("_mode", "form");
    setCurrentFieldValue("_currentPersonIndex", personIndex);

    // Load person's data into current state (excluding _people and _mode)
    const personData = people[personIndex]?.data || {};
    console.log("[PeoplePageClient] Loading person data:", personData);
    Object.keys(personData).forEach((key) => {
      setCurrentFieldValue(key, personData[key]);
    });

    // Update local state
    setMode("form");
    setCurrentPersonIndex(personIndex);

    console.log("[PeoplePageClient] Mode set to form, person index:", personIndex);
  };

  // Handle returning to list
  const handleBackToList = () => {
    // Save current form data to the person
    if (currentPersonIndex !== null) {
      const updatedPeople = [...people];
      const personData = {};

      // Collect all field values (excluding internal fields)
      Object.keys(currentPageValues).forEach((key) => {
        if (!key.startsWith("_")) {
          personData[key] = currentPageValues[key];
        }
      });

      updatedPeople[currentPersonIndex] = {
        index: currentPersonIndex,
        data: personData,
      };

      setCurrentFieldValue("_people", updatedPeople);

      // Clear form fields
      Object.keys(personData).forEach((key) => {
        setCurrentFieldValue(key, undefined);
      });
    }

    setMode("list");
    setCurrentPersonIndex(null);
    setCurrentFieldValue("_mode", "list");
    setCurrentFieldValue("_currentPersonIndex", null);
  };

  // Render list mode
  if (mode === "list") {
    console.log("[PeoplePageClient] Rendering LIST mode");
    return (
      <div className="people-page-wrapper list-mode">
        <div className="people-page-header">
          <h2>Persones de la unitat familiar</h2>
          <p>Total de persones: {numPeople}</p>
        </div>

        <div className="people-list">
          {Array.from({ length: numPeople }, (_, index) => {
            const person = people[index];
            const personData = person?.data || {};
            const hasData = Object.keys(personData).length > 0;

            return (
              <div key={index} className="person-card">
                <div className="person-card-header">
                  <h3>Persona {index + 1}</h3>
                  {hasData && <span className="person-status completed">✓</span>}
                  {!hasData && <span className="person-status pending">Pendent</span>}
                </div>
                <div className="person-card-body">
                  {hasData && (
                    <div className="person-summary">
                      {personData.nom && <p><strong>Nom:</strong> {personData.nom}</p>}
                      {personData.edat && <p><strong>Edat:</strong> {personData.edat}</p>}
                    </div>
                  )}
                  {!hasData && (
                    <p className="person-empty">No hi ha dades</p>
                  )}
                </div>
                <div className="person-card-footer">
                  <button
                    type="button"
                    onClick={() => handleSelectPerson(index)}
                    className="person-edit-button"
                  >
                    {hasData ? "Editar" : "Afegir dades"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Render form mode
  console.log("[PeoplePageClient] Rendering FORM mode for person:", currentPersonIndex);
  return (
    <div className="people-page-wrapper form-mode">
      <div className="people-page-header">
        <button
          type="button"
          onClick={handleBackToList}
          className="back-to-list-button"
        >
          ← Tornar a la llista
        </button>
        <h2>Persona {currentPersonIndex + 1}</h2>
      </div>

      {/* Render fields using the standard behavior */}
      <StandardPageClient page={page} pageIndex={pageIndex} />

      <div className="people-page-footer">
        <button
          type="button"
          onClick={handleBackToList}
          className="save-person-button"
        >
          Guardar i tornar a la llista
        </button>
      </div>
    </div>
  );
}

/**
 * Validation function for PeoplePageClient
 * - In list mode: always valid (can proceed to next page)
 * - In form mode: validates required fields like a normal form
 */
PeoplePageClient.validate = (currentState, page) => {
  const mode = currentState._mode || "list";

  // List mode always validates
  if (mode === "list") {
    return {
      isValid: true,
      errors: [],
    };
  }

  // Form mode validates required fields
  return validateRequiredFields(page, currentState);
};
