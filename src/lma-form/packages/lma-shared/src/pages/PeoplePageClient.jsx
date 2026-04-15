import { useState, useEffect } from "react";
import { StandardPageClient, validateRequiredFields, useFormState } from "form-client";

/**
 * PeoplePageClient - Custom page renderer for people-related forms
 *
 * This page shows a list of people based on unitat-familiar.num_persones
 * and allows editing each person individually.
 * By default, it starts in form mode for the first person.
 *
 * Modes:
 * - Form mode: Shows form for specific person (validates like normal form)
 * - List mode: Shows list of all people (always validates)
 */
export function PeoplePageClient({ page, pageIndex }) {
  const { getAllValues, getCurrentPageValues, setCurrentFieldValue, setFieldValue } = useFormState();

  // Get current page values
  const currentPageValues = getCurrentPageValues();

  // Initialize local state from form state (or defaults to form mode for first person)
  const [mode, setMode] = useState(currentPageValues._mode || "form");
  const [currentPersonIndex, setCurrentPersonIndex] = useState(currentPageValues._currentPersonIndex ?? 0);

  // Get all values to access num_persones from unitat-familiar page
  const allValues = getAllValues();

  // Sync local state with form state when it changes
  useEffect(() => {
    const formMode = currentPageValues._mode || "form";
    const formPersonIndex = currentPageValues._currentPersonIndex ?? 0;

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

  // Initialize people data structure based on num_persones from unitat-familiar page
  useEffect(() => {
    if (!currentPageValues._people) {
      // Get num_persones from unitat-familiar page, default to 1
      const numPersones = allValues["unitat-familiar"]?.num_persones || 1;

      // Initialize people array with that many empty people
      const initialPeople = Array.from({ length: numPersones }, (_, index) => ({
        index,
        data: {}
      }));

      setCurrentFieldValue("_people", initialPeople);
      console.log("[PeoplePageClient] Initialized with", numPersones, "people from unitat-familiar.num_persones");
    }
  }, [currentPageValues._people, allValues, setCurrentFieldValue]);

  // Initialize mode and currentPersonIndex to start in form mode for first person
  useEffect(() => {
    if (currentPageValues._mode === undefined) {
      setCurrentFieldValue("_mode", "form");
      console.log("[PeoplePageClient] Set initial mode to 'form'");
    }
    if (currentPageValues._currentPersonIndex === undefined) {
      setCurrentFieldValue("_currentPersonIndex", 0);
      console.log("[PeoplePageClient] Set initial person index to 0");
    }
  }, [currentPageValues._mode, currentPageValues._currentPersonIndex, setCurrentFieldValue]);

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

  // Handle adding a new person
  const handleAddPerson = () => {
    const newPeople = [...people, { index: people.length, data: {} }];
    setCurrentFieldValue("_people", newPeople);
    // Update num_persones in unitat-familiar page
    setFieldValue("unitat-familiar", "num_persones", newPeople.length);
    console.log("[PeoplePageClient] Added person, total:", newPeople.length);
  };

  // Handle removing a person
  const handleRemovePerson = (personIndex) => {
    if (people.length <= 1) {
      alert("Ha d'haver com a mínim una persona");
      return;
    }

    const updatedPeople = people
      .filter((_, idx) => idx !== personIndex)
      .map((person, idx) => ({ index: idx, data: person.data }));

    setCurrentFieldValue("_people", updatedPeople);
    // Update num_persones in unitat-familiar page
    setFieldValue("unitat-familiar", "num_persones", updatedPeople.length);
    console.log("[PeoplePageClient] Removed person, total:", updatedPeople.length);
  };

  // Render list mode
  if (mode === "list") {
    console.log("[PeoplePageClient] Rendering LIST mode with", people.length, "people");
    return (
      <div className="people-page-wrapper list-mode">
        <div className="people-page-header">
          <h2>Persones de la unitat familiar</h2>
          <p>Total de persones: {people.length}</p>
          <button
            type="button"
            onClick={handleAddPerson}
            className="add-person-button"
          >
            + Afegir persona
          </button>
        </div>

        <div className="people-list">
          {people.map((person, index) => {
            const personData = person.data || {};
            const hasData = personData.nom || personData.edat;

            return (
              <div key={index} className="person-card">
                <div className="person-card-header">
                  <h3>Persona {index + 1}</h3>
                  {hasData && <span className="person-status completed">✓</span>}
                  {!hasData && <span className="person-status pending">Pendent</span>}
                </div>
                <div className="person-card-body">
                  {hasData ? (
                    <div className="person-summary">
                      {personData.nom && <p><strong>Nom:</strong> {personData.nom}</p>}
                      {personData.edat && <p><strong>Edat:</strong> {personData.edat}</p>}
                    </div>
                  ) : (
                    <p className="person-empty">No hi ha dades</p>
                  )}
                </div>
                <div className="person-card-footer">
                  {people.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePerson(index)}
                      className="person-remove-button"
                      title="Eliminar persona"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M10 11v6"/>
                        <path d="M14 11v6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
                        <path d="M3 6h18"/>
                        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  )}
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
      {/* Render fields using the standard behavior */}
      <StandardPageClient page={page} pageIndex={pageIndex} />
    </div>
  );
}

/**
 * Validation function for PeoplePageClient
 * - In list mode: always valid (can proceed to next page)
 * - In form mode: validates required fields, then saves person data
 */
PeoplePageClient.validate = (currentState, page) => {
  const mode = currentState._mode || "form";

  // List mode always validates and allows navigation
  if (mode === "list") {
    return {
      isValid: true,
      errors: [],
    };
  }

  // Form mode: validate required fields
  const validationResult = validateRequiredFields(page, currentState);

  // If validation passes, we need to save the person and return to list
  // We signal this with a special action that the navigation handler will execute
  if (validationResult.isValid) {
    const currentPersonIndex = currentState._currentPersonIndex;
    const people = currentState._people || [];

    // Collect person data (exclude internal fields)
    const personData = {};
    Object.keys(currentState).forEach((key) => {
      if (!key.startsWith("_")) {
        personData[key] = currentState[key];
      }
    });

    // Return validation result with save action
    return {
      isValid: true,
      errors: [],
      savePersonAndReturnToList: true,
      personIndex: currentPersonIndex,
      personData: personData,
      people: people,
    };
  }

  // Validation failed
  return validationResult;
};
