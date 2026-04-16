import { useState, useEffect } from "react";
import { StandardPageClient, validateRequiredFields, useFormState } from "form-client";

/**
 * PeoplePageClient - Dynamic page with two modes for managing family unit members
 *
 * MODES:
 * ------
 * 1. LIST MODE (default):
 *    - Shows cards for all people in the family unit
 *    - Displays which people have data and which are pending
 *    - Allows adding/removing people
 *    - VALIDATION: Only allows proceeding to next page when ALL people have data (have a 'nom' value)
 *
 * 2. FORM MODE:
 *    - Shows form fields for editing a specific person
 *    - Validates required fields before saving
 *    - Returns to list mode after successful validation
 *
 * DATA REQUIREMENTS:
 * -----------------
 * - A person is considered to have data when they have a value in the 'nom' (name) field
 * - Number of people is determined by 'unitat-familiar.num_persones' from the form state
 * - People data is stored in '_people' array in the page state
 */
export function PeoplePageClient({ page, pageIndex }) {
  const { getAllValues, getCurrentPageValues, setCurrentFieldValue, setFieldValue, getI18nContext, setI18nContext } = useFormState();

  const currentPageValues = getCurrentPageValues();
  const allValues = getAllValues();

  // Local state for mode and current person being edited
  const [mode, setMode] = useState(currentPageValues._mode || "list");
  const [currentPersonIndex, setCurrentPersonIndex] = useState(currentPageValues._currentPersonIndex ?? null);

  // Sync local state with form state changes
  useEffect(() => {
    const formMode = currentPageValues._mode || "list";
    const formPersonIndex = currentPageValues._currentPersonIndex ?? null;

    if (formMode !== mode) {
      setMode(formMode);
    }
    if (formPersonIndex !== currentPersonIndex) {
      setCurrentPersonIndex(formPersonIndex);
    }
  }, [currentPageValues._mode, currentPageValues._currentPersonIndex, mode, currentPersonIndex]);

  // Initialize people array - load from saved state or create new from num_persones
  useEffect(() => {
    if (!currentPageValues._people) {
      // Get the page name from the page config
      const pageName = page.name || `page-${pageIndex}`;

      // Check if there's already saved data in the persones page state
      const savedPeopleData = allValues[pageName]?._people;

      if (savedPeopleData && Array.isArray(savedPeopleData)) {
        // Load existing people data from saved state
        setCurrentFieldValue("_people", savedPeopleData);
      } else {
        // No saved data, initialize new people array from num_persones
        const numPersones = allValues["unitat-familiar"]?.num_persones || 1;
        const initialPeople = Array.from({ length: numPersones }, (_, index) => ({
          index,
          data: {}
        }));
        setCurrentFieldValue("_people", initialPeople);
      }
    }
  }, [currentPageValues._people, allValues, setCurrentFieldValue, page.name, pageIndex]);

  // Initialize mode based on whether any person has data
  useEffect(() => {
    if (currentPageValues._mode === undefined && currentPageValues._people) {
      // Check if any person has data
      const anyPersonHasData = currentPageValues._people.some(person => person.data?.nom);

      if (anyPersonHasData) {
        // At least one person has data, show list mode
        setCurrentFieldValue("_mode", "list");
      } else {
        // No person has data, show form mode for first person
        setCurrentFieldValue("_mode", "form");
        setCurrentFieldValue("_currentPersonIndex", 0);
        setCurrentFieldValue("is_the_person_in_front_of_the_computer", true);
      }
    }
  }, [currentPageValues._mode, currentPageValues._people, setCurrentFieldValue]);

  const people = currentPageValues._people || [];

  // Switch to form mode and load person data for editing
  const handleSelectPerson = (personIndex) => {
    // Load person's existing data into form fields
    const personData = people[personIndex]?.data || {};
    Object.keys(personData).forEach((key) => {
      setCurrentFieldValue(key, personData[key]);
    });

    // For the first person, always set is_the_person_in_front_of_the_computer to true
    if (personIndex === 0) {
      setCurrentFieldValue("is_the_person_in_front_of_the_computer", true);
    } else {
      setCurrentFieldValue("is_the_person_in_front_of_the_computer", false);

      // Copy codi_postal_empadronament from person 0 if it exists and not already set
      const person0Data = people[0]?.data || {};
      if (person0Data.codi_postal_empadronament && !personData.codi_postal_empadronament) {
        setCurrentFieldValue("codi_postal_empadronament", person0Data.codi_postal_empadronament);
      }
    }

    // Update i18nContext[2] based on person index
    const currentI18nContext = getI18nContext();
    const newI18nContext = [...currentI18nContext];
    newI18nContext[0] = personIndex === 0 ? "second" : "third";
    setI18nContext(newI18nContext);
    console.log("context >>> ", newI18nContext)

    // Switch to form mode
    setCurrentFieldValue("_mode", "form");
    setCurrentFieldValue("_currentPersonIndex", personIndex);
    setMode("form");
    setCurrentPersonIndex(personIndex);
  };

  // Add a new person to the family unit
  const handleAddPerson = () => {
    const newPeople = [...people, { index: people.length, data: {} }];
    setCurrentFieldValue("_people", newPeople);
    setFieldValue("unitat-familiar", "num_persones", newPeople.length);
  };

  // Remove a person from the family unit
  const handleRemovePerson = (personIndex) => {
    // First person (index 0) can never be removed
    if (personIndex === 0) {
      alert("La primera persona no es pot eliminar");
      return;
    }

    const updatedPeople = people
      .filter((_, idx) => idx !== personIndex)
      .map((person, idx) => ({ index: idx, data: person.data }));

    setCurrentFieldValue("_people", updatedPeople);
    setFieldValue("unitat-familiar", "num_persones", updatedPeople.length);
  };

  // Check if a person has data (name is required)
  const personHasData = (person) => {
    return Boolean(person.data?.nom);
  };

  // ========================================
  // LIST MODE - Show all people as cards
  // ========================================
  if (mode === "list") {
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
            const hasData = personHasData(person);
            const personData = person.data || {};

            // Build title: show name if available, otherwise "Persona N"
            let title;
            if (personData.nom) {
              // First person: add (Vosté) to their name
              title = index === 0 ? `${personData.nom} (Vosté)` : personData.nom;
            } else {
              // No name: show "Persona N"
              title = `Persona ${index + 1}`;
            }

            return (
              <div key={index} className="person-card">
                <div className="person-card-header">
                  <h3>{title}</h3>
                  {hasData && <span className="person-status completed">✓</span>}
                  {!hasData && <span className="person-status pending">Pendent</span>}
                </div>

                <div className="person-card-body">
                  {hasData ? (
                    <div className="person-summary">
                      <p><strong>Nom:</strong> {personData.nom}</p>
                      {personData.edat && <p><strong>Edat:</strong> {personData.edat}</p>}
                    </div>
                  ) : (
                    <p className="person-empty">No hi ha dades</p>
                  )}
                </div>

                <div className="person-card-footer">
                  {index !== 0 && (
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

  // ========================================
  // FORM MODE - Edit specific person
  // ========================================
  return (
    <div className="people-page-wrapper form-mode">
      <StandardPageClient page={page} pageIndex={pageIndex} />
    </div>
  );
}

/**
 * Validation function for PeoplePageClient
 * Only validates data correctness, doesn't control navigation
 *
 * LIST MODE:
 * - Always valid (no fields to validate in list view)
 *
 * FORM MODE:
 * - Validates required fields for the current person
 * - If valid: saves data to _people array
 * - If invalid: shows field errors
 */
PeoplePageClient.validate = (currentState, page) => {
  const mode = currentState._mode || "list";
  const people = currentState._people || [];

  // ========================================
  // LIST MODE VALIDATION
  // ========================================
  if (mode === "list") {
    // No fields to validate in list mode, always valid
    return {
      isValid: true,
      errors: [],
    };
  }

  // ========================================
  // FORM MODE VALIDATION
  // ========================================
  const validationResult = validateRequiredFields(page, currentState);
  const currentPersonIndex = currentState._currentPersonIndex;

  // If validation passes: save person data to _people array
  if (validationResult.isValid) {
    // Collect person data (exclude internal fields starting with _)
    const personData = {};
    Object.keys(currentState).forEach((key) => {
      if (!key.startsWith("_")) {
        personData[key] = currentState[key];
      }
    });

    // For the first person, automatically set is_the_person_in_front_of_the_computer to true
    if (currentPersonIndex === 0) {
      personData.is_the_person_in_front_of_the_computer = true;
    }

    // Save person data into _people array
    const updatedPeople = [...people];
    updatedPeople[currentPersonIndex] = {
      index: currentPersonIndex,
      data: personData,
    };

    // Prepare state changes to apply
    const stateChanges = {
      _people: updatedPeople,
    };

    // Data is valid, save it
    return {
      isValid: true,
      errors: [],
      applyStateChanges: stateChanges,
    };
  }

  // Validation failed: show errors
  return {
    isValid: false,
    errors: validationResult.errors,
  };
};

/**
 * Navigation control function for PeoplePageClient
 * Determines if the page can proceed to the next page
 *
 * LIST MODE:
 * - Checks if ALL people have data (have a 'nom' value)
 * - Returns true only when all people are complete
 *
 * FORM MODE:
 * - Always returns false and switches to list mode
 * - User must be in list mode to proceed to next page
 */
PeoplePageClient.canIContinue = (currentState) => {
  const mode = currentState._mode || "list";
  const people = currentState._people || [];

  // ========================================
  // FORM MODE - Switch to list mode
  // ========================================
  if (mode === "form") {
    // Collect person data to clear from state
    const personData = {};
    Object.keys(currentState).forEach((key) => {
      if (!key.startsWith("_")) {
        personData[key] = currentState[key];
      }
    });

    // Prepare state changes: switch to list mode and clear form fields
    const stateChanges = {
      _mode: "list",
      _currentPersonIndex: null,
      is_the_person_in_front_of_the_computer: undefined,
    };

    // Clear all form fields
    Object.keys(personData).forEach((key) => {
      stateChanges[key] = undefined;
    });

    // Return false (can't continue) and apply state changes
    return {
      canContinue: false,
      applyStateChanges: stateChanges,
    };
  }

  // ========================================
  // LIST MODE - Check if all people have data
  // ========================================
  const incompletePeople = [];
  people.forEach((person, index) => {
    if (!person.data?.nom) {
      incompletePeople.push(index + 1);
    }
  });

  // If any person is incomplete, prevent navigation
  if (incompletePeople.length > 0) {
    return {
      canContinue: false,
      error: `Cal completar les dades de ${incompletePeople.length === 1 ? "la persona" : "les persones"} ${incompletePeople.join(", ")}`,
    };
  }

  // All people have data, allow navigation
  return {
    canContinue: true,
  };
};
