import { useState, useEffect } from "react";
import { StepperFormClient } from "form-client";

/**
 * Main App component for the form client
 * Fetches form configuration and renders it using FormClient
 */
export function App() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch form configuration from server
    const fetchConfig = async () => {
      try {
        const response = await fetch("http://localhost:3000/");
        if (!response.ok) {
          throw new Error("Failed to fetch form configuration");
        }
        const data = await response.json();
        setConfig(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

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
    <div className="app">
      <h1>Form Client</h1>
      <StepperFormClient config={config} initialPage={0}>
        {({ FormContent, pages, goToPage, goToNextPage, goToPreviousPage, currentPageIndex, totalPages, isFirstPage, isLastPage }) => (
          <>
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
            </div>
          </>
        )}
      </StepperFormClient>
    </div>
  );
}
