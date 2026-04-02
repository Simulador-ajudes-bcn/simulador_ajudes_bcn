import { useState, useEffect } from "react";
import { StepperFormClient } from "form-client";
import { AppProvider } from "form-base";

/**
 * Main App component for the form client
 * Fetches form configuration and i18n data, renders it using FormClient
 * Demonstrates state management with page-fieldname-value structure
 *
 * @param {Object} props
 * @param {Object} [props.initialFormState] - Initial form state { pageIndex: { fieldName: value } }
 * @param {string} [props.simulationIdentifier] - Simulation identifier from URL hash
 */
export function App({ initialFormState = {}, simulationIdentifier = null }) {
  const [config, setConfig] = useState(null);
  const [langs, setLangs] = useState(null);
  const [language] = useState("ca"); // setLanguage removed - language switching not yet implemented
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadedFormState, setLoadedFormState] = useState(null);

  useEffect(() => {
    // Read from dataset attributes on #root element first, fallback to env variables
    const rootElement = document.getElementById("root");
    const formBackendUrl =
      rootElement?.dataset?.formbackendurl ||
          import.meta.env.FORM_BACKEND_URL ||
      "http://localhost:3000";
    const i18nBackendUrl =
      rootElement?.dataset?.i18nbackendurl ||
      import.meta.env.I18N_BACKEND_URL ||
      null;
    const simulationLoadUrl =
      rootElement?.dataset?.simulationloadurl ||
      import.meta.env.SIMULATION_LOAD_URL ||
      null;

    // Fetch form configuration and i18n data
    const fetchData = async () => {
      try {
        // Fetch form configuration
        const formResponse = await fetch(formBackendUrl);
        if (!formResponse.ok) {
          throw new Error("Failed to fetch form configuration");
        }
        const formData = await formResponse.json();
        setConfig(formData);

        // Fetch i18n data if URL is configured
        if (i18nBackendUrl) {
          const i18nResponse = await fetch(i18nBackendUrl);
          if (i18nResponse.ok) {
            const i18nData = await i18nResponse.json();
            setLangs(i18nData);
          }
        }

        console.log(">>>", simulationIdentifier, simulationLoadUrl, !initialFormState, Object.keys(initialFormState).length === 0);
        // Fetch simulation data if identifier exists and no initial form state provided
        const shouldLoadSimulation =
          simulationIdentifier &&
          simulationLoadUrl &&
          (!initialFormState || Object.keys(initialFormState).length === 0);

        if (shouldLoadSimulation) {
          const simulationUrl = `${simulationLoadUrl}/${simulationIdentifier}`;
          console.log("loading simulation", simulationUrl)
          const simulationResponse = await fetch(simulationUrl);
          if (simulationResponse.ok) {
            const simulationData = await simulationResponse.json();
            setLoadedFormState(simulationData);
          } else {
            console.warn(`Failed to load simulation data from ${simulationUrl}`);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [simulationIdentifier]);

  const handleSubmit = (formState) => {
    console.log("Form submitted with state:", formState);
    // formState structure: { pageIndex: { fieldName: value } }
    // Example: { 0: { name: "John", age: 30 }, 1: { email: "john@example.com" } }
  };

  // Merge any provided initialFormState with loaded simulation data
  // Priority: initialFormState > loadedFormState
  const mergedInitialState = { ...loadedFormState, ...initialFormState };

  if (loading) {
    return <div>Loading form...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!config) {
    return <div>No form configuration available</div>;
  }

  return (
    <AppProvider langs={langs} language={language}>
      <div className="app lma-form-client">
        <h1>Form Client</h1>
        <StepperFormClient
          config={config}
          initialPage={0}
          initialState={mergedInitialState}
          onSubmit={handleSubmit}
        >
          {({
            FormContent,
            pages,
            goToPage,
            goToNextPage,
            goToPreviousPage,
            currentPageIndex,
            totalPages,
            isFirstPage,
            isLastPage,
            handleSubmit,
            getAllValues,
          }) => (
            <form onSubmit={handleSubmit}>
              {/* Page selector tabs - placed at the top */}
              <div className="page-selector">
                {pages.map((page, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => goToPage(index)}
                    disabled={currentPageIndex === index}
                  >
                    {page.name || `Page ${index + 1}`}
                  </button>
                ))}
              </div>

              {/* The actual form content - placed in the middle */}
              <FormContent />

              {/* Navigation buttons - placed at the bottom */}
              <div className="stepper-navigation">
                <button
                  type="button"
                  onClick={goToPreviousPage}
                  disabled={isFirstPage}
                >
                  Previous
                </button>

                <span className="page-indicator">
                  Page {currentPageIndex + 1} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={goToNextPage}
                  disabled={isLastPage}
                >
                  Next
                </button>
                { (currentPageIndex + 1 === totalPages) &&
                <button type="submit">
                  Submit
                </button>}
              </div>

              {/* Debug: Show current form state */}
              <details style={{ marginTop: "20px" }}>
                <summary>Form State (Debug)</summary>
                <pre>{JSON.stringify(getAllValues(), null, 2)}</pre>
              </details>
            </form>
          )}
        </StepperFormClient>
      </div>
    </AppProvider>
  );
}
