import { useState, useEffect } from "react";
import { PageFormClient } from "./PageFormClient";
import { FormStateProvider, useFormState } from "./FormStateContext";
import { validatePage } from "./validatePage";

/**
 * StepperFormClientContent - Internal component that uses form state
 */
function StepperFormClientContent({
  config,
  initialPage = 0,
  children,
  onSubmit,
  onPageChange,
}) {
  const pages = config?.pages || [];
  const [currentPageIndex, setCurrentPageIndex] = useState(initialPage);
  const {
    getAllValues,
    getI18nContext,
    setI18nContext,
    initializeCurrentFromPage,
    transferCurrentToPage,
    getCurrentPageValues,
    setCurrentErrors,
    clearCurrentErrors,
    setCurrentFieldValue,
  } = useFormState();

  // Initialize _current from current page when page changes
  useEffect(() => {
    const currentPage = pages[currentPageIndex];
    if (currentPage) {
      const pageName = currentPage.name || `page-${currentPageIndex}`;
      initializeCurrentFromPage(pageName);
    }
  }, [currentPageIndex, pages, initializeCurrentFromPage]);

  // Method to navigate to a specific page by index
  const goToPage = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < pages.length) {
      const fromPage = pages[currentPageIndex];
      const fromPageName = fromPage?.name || `page-${currentPageIndex}`;

      // Validate the current page before allowing navigation
      const currentState = getCurrentPageValues();
      const validationResult = validatePage(fromPage, currentState);

      // Create event-like object with preventDefault
      const event = {
        fromPageIndex: currentPageIndex,
        toPageIndex: pageIndex,
        defaultPrevented: false,
        validationResult,
        preventDefault: function () {
          this.defaultPrevented = true;
        },
      };

      // Prevent navigation if validation fails
      if (!validationResult.isValid) {
        event.preventDefault();
        // Store errors in _current state
        setCurrentErrors(validationResult.errors);
      } else {
        // Clear any previous errors
        clearCurrentErrors();

        // Check if validation result includes a special action (e.g., save person and return to list)
        if (validationResult.savePersonAndReturnToList) {
          console.log("[StepperFormClient] Handling savePersonAndReturnToList action");

          // Save person data to _people array
          const updatedPeople = [...(validationResult.people || [])];
          updatedPeople[validationResult.personIndex] = {
            index: validationResult.personIndex,
            data: validationResult.personData,
          };

          // Update state: save people, switch to list mode, clear form fields
          setCurrentFieldValue("_people", updatedPeople);
          setCurrentFieldValue("_mode", "list");
          setCurrentFieldValue("_currentPersonIndex", null);

          // Clear all form fields (except internal fields)
          Object.keys(validationResult.personData).forEach((key) => {
            setCurrentFieldValue(key, undefined);
          });

          // Prevent navigation - stay on the same page
          event.preventDefault();
          console.log("[StepperFormClient] Person saved, returned to list mode");
          return;
        }
      }

      // Call onPageChange hook if provided
      if (onPageChange) {
        onPageChange(event);
      }

      // Only change page if preventDefault was not called
      if (!event.defaultPrevented) {
        // Transfer _current to the page name before navigating
        transferCurrentToPage(fromPageName);

        //console.log("[StepperFormClient] Changing page to:", pageIndex);
        setCurrentPageIndex(pageIndex);
      } else {
        //console.log("[StepperFormClient] Page change prevented");
      }
    }
  };

  // Method to go to the next page
  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      goToPage(currentPageIndex + 1);
    }
  };

  // Method to go to the previous page
  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      goToPage(currentPageIndex - 1);
    }
  };

  const currentPage = pages[currentPageIndex];
  const isFirstPage = currentPageIndex === 0;
  const isLastPage = currentPageIndex === pages.length - 1;

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate current page before submission
    const currentPage = pages[currentPageIndex];
    const currentState = getCurrentPageValues();
    const validationResult = validatePage(currentPage, currentState);

    if (!validationResult.isValid) {
      // Store errors in _current state
      setCurrentErrors(validationResult.errors);

      // Create event to notify validation failure
      const event = {
        fromPageIndex: currentPageIndex,
        toPageIndex: currentPageIndex,
        defaultPrevented: true,
        validationResult,
        preventDefault: function () {
          this.defaultPrevented = true;
        },
      };

      if (onPageChange) {
        onPageChange(event);
      }
      return; // Don't submit if validation fails
    }

    // Clear any previous errors
    clearCurrentErrors();

    // Transfer _current to page name before submitting
    const currentPageName = currentPage?.name || `page-${currentPageIndex}`;
    transferCurrentToPage(currentPageName);

    if (onSubmit) {
      // Get all values after transfer
      const formState = getAllValues();
      onSubmit(formState);
    }
  };

  // Render current form page
  // FormContent is a stable component that doesn't recreate on every render
  const FormContent = () =>
    currentPage ? (
      <PageFormClient page={currentPage} pageIndex={currentPageIndex} />
    ) : null;

  // All state, methods, and components to pass to children
  const renderProps = {
    // Components
    FormContent,

    // Configuration
    pages,
    config,

    // Navigation methods
    goToPage,
    goToNextPage,
    goToPreviousPage,

    // State
    currentPageIndex,
    currentPage,
    totalPages: pages.length,

    // Helper flags
    isFirstPage,
    isLastPage,

    // Form submission
    handleSubmit,

    // Form state access
    getAllValues,
    getI18nContext,
    setI18nContext,
  };

  return children ? children(renderProps) : null;
}

/**
 * StepperFormClient - Renders a form with step-by-step page navigation
 *
 * A headless form renderer that manages navigation state and provides render props
 * for complete UI customization. You control where to place the form, navigation buttons,
 * page selectors, or any other UI elements.
 * Provides state management for field values organized by page and field name.
 *
 * @param {Object} props
 * @param {Object} props.config - Form configuration with pages and fields
 * @param {number} [props.initialPage=0] - Initial page index to display
 * @param {Function} props.children - Render prop function that receives all form state and components
 * @param {Object} [props.initialState={}] - Initial form state { pageName: { fieldName: value } }
 * @param {Array} [props.initialI18nContext=[]] - Initial i18n context array
 * @param {Function} [props.onSubmit] - Optional submit handler, receives form state
 * @param {Function} [props.onFieldChange] - Optional hook called when field value changes: ({ pageName, fieldName, value, oldValue, formState }) => {}
 * @param {Function} [props.onPageChange] - Optional hook called when page change is requested: (event) => { event.preventDefault() }
 *
 * @example
 * <StepperFormClient
 *   config={formConfig}
 *   initialPage={0}
 *   initialState={{ "page-1": { name: "John" } }}
 *   initialI18nContext={["third", "masculine"]}
 *   onFieldChange={({ pageName, fieldName, value, oldValue, formState }) => console.log('Field changed')}
 *   onPageChange={(event) => { if (!isValid) event.preventDefault(); }}
 * >
 *   {({ FormContent, pages, goToPage, goToNextPage, goToPreviousPage, currentPageIndex, totalPages, isFirstPage, isLastPage, handleSubmit, getAllValues, getI18nContext, setI18nContext }) => (
 *     <form onSubmit={handleSubmit}>
 *       <div className="page-tabs">
 *         {pages.map((page, i) => (
 *           <button type="button" key={i} onClick={() => goToPage(i)}>{page.name}</button>
 *         ))}
 *       </div>
 *       <FormContent />
 *       <button type="button" onClick={goToPreviousPage} disabled={isFirstPage}>Prev</button>
 *       <button type="button" onClick={goToNextPage} disabled={isLastPage}>Next</button>
 *       <button type="submit">Submit</button>
 *     </form>
 *   )}
 * </StepperFormClient>
 */
export function StepperFormClient({
  config,
  initialPage = 0,
  children,
  initialState = {},
  initialI18nContext = [],
  onSubmit,
  onFieldChange,
  onPageChange,
}) {
  return (
    <FormStateProvider
      initialState={initialState}
      initialI18nContext={initialI18nContext}
      onFieldChange={onFieldChange}
    >
      <StepperFormClientContent
        config={config}
        initialPage={initialPage}
        onSubmit={onSubmit}
        onPageChange={onPageChange}
      >
        {children}
      </StepperFormClientContent>
    </FormStateProvider>
  );
}
