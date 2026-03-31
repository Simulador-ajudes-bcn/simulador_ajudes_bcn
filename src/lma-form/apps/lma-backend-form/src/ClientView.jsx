import { StepperFormClient } from "form-client";
import { AppProvider } from "form-base";

/**
 * Client view wrapper that loads the lma-form-client styles
 * and renders the form in preview mode
 */
export function ClientView({ config, langs, language = "ca" }) {
  return (
    <AppProvider langs={langs} language={language}>
      <div className="client-view-wrapper lma-form-client">
        <StepperFormClient config={config} initialPage={0}>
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
          }) => (
            <>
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

              <FormContent />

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
    </AppProvider>
  );
}
