import { useState, useRef, useCallback } from "react";
import { StepperFormClient } from "form-client";
import { AppProvider, RenderedText, I18N } from "form-base";
import {
  getAppConfigFromDataset,
  useFormData,
  getCsrfToken,
  front2back,
} from "lma-shared";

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
  // Read from dataset attributes on #root element first, fallback to env variables
  const fallbacks = window.lmaClientDebug
    ? {
        formBackendUrl: import.meta.env.FORM_BACKEND_URL || null,
        i18nBackendUrl: import.meta.env.I18N_BACKEND_URL || null,
        simulationLoadUrl: import.meta.env.SIMULATION_LOAD_URL || null,
        simulationCalculateUrl:
          import.meta.env.SIMULATION_CALCULATE_URL || null,
        simulationResultsUrl: import.meta.env.SIMULATION_RESULTS_URL || null,
        formWealthValuesUrl: import.meta.env.FORM_WEALTH_VALUES_URL || null,
      }
    : {};
  const appConfig = getAppConfigFromDataset(fallbacks);
  const [language] = useState(appConfig.language); // This is right as it comes from the appConfig loaded in previous line
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Use shared hook to fetch form data
  const { config, langs, loadedFormState, loading, error } = useFormData({
    formBackendUrl: appConfig.formBackendUrl,
    i18nBackendUrl: appConfig.i18nBackendUrl,
    simulationLoadUrl: appConfig.simulationLoadUrl,
    simulationIdentifier,
    initialFormState,
  });

  // Store setI18nContext ref so field change handler can access it
  const setI18nContextRef = useRef(null);

  // Hook: Called when a field value changes
  const handleFieldChange = useCallback(
    ({ pageIndex, fieldName, value, oldValue, formState }) => {
      if (window.lmaClientDebug) {
        /*
        console.log("Field changed:", {
          pageIndex,
          fieldName,
          value,
          oldValue,
          formState,
        });
        */
      }

      if (fieldName === "num_persones") {
        const new_value = parseInt(value);
        if (new_value < 1) {
          return { value: undefined };
        }
      }

      if (fieldName === "edat") {
        const new_value = parseInt(value);
        if (new_value < 0) return {value: 0};
        if (new_value > 110) return {value: 110};
      }

      // Update i18nContext based on field changes
      if (fieldName === "sexe" && setI18nContextRef.current) {
        const currentContext = formState.i18nContext;
        const newContext = [...currentContext];
        newContext[1] = value === "dona" ? "feminine" : "masculine";
        setI18nContextRef.current(newContext);
      }
    },
    [],
  );

  // Hook: Called when page change is requested
  const handlePageChange = (event) => {
    if (window.lmaClientDebug) {
      /*
      console.log("Page change requested:", {
        from: event.fromPageIndex,
        to: event.toPageIndex,
        validationResult: event.validationResult,
      });
      */
    }

    // Handle validation errors
    if (event.validationResult && !event.validationResult.isValid) {
      console.error("Page validation failed:", event.validationResult.errors);
      // Scroll to the first field with a validation error
      setTimeout(() => {
        const firstError = document.querySelector(".validation-error");
        if (firstError) {
          firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 0);
      return; // Don't scroll to top if validation failed
    }

    window.scrollTo(0, 0);
  };

  const handleSubmit = async (formState) => {
    console.log("Form submitted with state:", formState);
    // formState structure: { pageIndex: { fieldName: value } }
    // Example: { 0: { name: "John", age: 30 }, 1: { email: "john@example.com" } }

    // Send POST to simulation calculate URL if configured
    if (appConfig.simulationCalculateUrl) {
      console.log("Setting isSubmitting to true");
      setIsSubmitting(true);

      // Force a small delay to ensure React can process the state update
      await new Promise(resolve => setTimeout(resolve, 50));
      try {
        const data2back = front2back(formState);
        const response = await fetch(appConfig.simulationCalculateUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": getCsrfToken(),
          },
          body: JSON.stringify(data2back),
        });

        if (response.ok) {
          const data = await response.json();
          const simulationId = data.simulation_id;

          if (data.results_url) {
            window.location.href = data.results_url;
            return;
          }

          // Redirect to results URL with simulation ID
          if (simulationId && appConfig.simulationResultsUrl) {
            const resultsUrl = `${appConfig.simulationResultsUrl}/${simulationId}`;
            window.location.href = resultsUrl;
          } else {
            console.warn(
              "No simulation_id in response or simulationResultsUrl not configured",
            );
            setIsSubmitting(false);
          }
        } else {
          console.error("Failed to submit form:", response.statusText);
          alert("Error submitting form. Please try again.");
          setIsSubmitting(false);
        }
      } catch (error) {
        console.error("Error submitting form:", error);
        alert("Error submitting form. Please try again.");
        setIsSubmitting(false);
      }
    } else {
      console.warn("simulationCalculateUrl not configured");
    }
  };

  // Merge any provided initialFormState with loaded simulation data
  // Priority: initialFormState > loadedFormState > defaults
  const defaultFormState = simulationIdentifier
    ? {}
    : { "unitat-familiar": { num_persones: "1" } };
  const mergedInitialState = { ...defaultFormState, ...loadedFormState, ...initialFormState };

  if (isSubmitting) {
    console.log("Showing submitting spinner");
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!config) {
    return <div>No form configuration available</div>;
  }

  return (
    <div className="app lma-form-client">
      <StepperFormClient
        config={config}
        initialPage={simulationIdentifier ? 1 : 0}
        initialState={mergedInitialState}
        initialI18nContext={config?.i18nContext || []}
        onSubmit={handleSubmit}
        onFieldChange={handleFieldChange}
        onPageChange={handlePageChange}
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
          getI18nContext,
          setI18nContext,
        }) => {
          // Store setI18nContext in ref so handleFieldChange can access it
          setI18nContextRef.current = setI18nContext;

          return (
            <AppProvider
              langs={langs}
              language={language}
              i18nContext={getI18nContext()}
              appConfig={appConfig}
            >
              <form onSubmit={handleSubmit}>
                {/* Page selector tabs - placed at the top */}
                <div className="page-selector">
                  {pages.map((page, index) => {
                    // Determine if this button should show as completed/active
                    const isCompleted = index <= currentPageIndex;
                    const isCurrent = index === currentPageIndex;

                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => goToPage(index)}
                        disabled={isCurrent}
                        className={isCompleted ? "completed" : ""}
                      >
                        {page.name || (
                          <>
                            <RenderedText text="pagina" mode={I18N} /> {index + 1}
                          </>
                        )}
                      </button>
                    );
                  })}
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
                    <RenderedText text="tornar" mode={I18N} />
                  </button>

                  <span className="page-indicator">
                    <RenderedText text="pagina" mode={I18N} /> {currentPageIndex + 1}{" "}
                    <RenderedText text="de" mode={I18N} /> {totalPages}
                  </span>

                  {currentPageIndex + 1 !== totalPages && (
                    <button
                      type="button"
                      onClick={goToNextPage}
                      disabled={isLastPage}
                    >
                      <RenderedText text="validar" mode={I18N} />
                    </button>
                  )}

                  {currentPageIndex + 1 === totalPages && (
                    <button type="submit">
                      <RenderedText text="validar" mode={I18N} />
                    </button>
                  )}
                </div>

                {/* Debug: Show current form state */}
                {window.lmaClientDebug !== null && window.lmaClientDebug && (
                  <details style={{ marginTop: "20px" }}>
                    <summary>
                      <RenderedText text="form_state_debug" mode={I18N} />
                    </summary>
                    <pre>{JSON.stringify(getAllValues(), null, 2)}</pre>
                  </details>
                )}
              </form>
            </AppProvider>
          );
        }}
      </StepperFormClient>
    </div>
  );
}
