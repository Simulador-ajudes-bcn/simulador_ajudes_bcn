import { useState, useEffect, useCallback } from "react";
import { PageFormClient } from "./PageFormClient";
import { FormStateProvider, useFormState } from "./FormStateContext";
import { validatePage } from "./validatePage";
import { checkCanContinue } from "./checkCanContinue";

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

      // Apply any state changes requested by the validator
      if (validationResult.applyStateChanges) {
        Object.keys(validationResult.applyStateChanges).forEach((key) => {
          setCurrentFieldValue(key, validationResult.applyStateChanges[key]);
        });
      }

      // Prevent navigation if validation fails
      if (!validationResult.isValid) {
        event.preventDefault();
        // Store errors in _current state
        setCurrentErrors(validationResult.errors);
      } else {
        // Clear any previous errors
        clearCurrentErrors();

        // After validation passes, check if page allows navigation
        const updatedState = getCurrentPageValues();
        const canContinueResult = checkCanContinue(fromPage, updatedState);

        // Apply any state changes requested by canIContinue
        if (canContinueResult.applyStateChanges) {
          Object.keys(canContinueResult.applyStateChanges).forEach((key) => {
            setCurrentFieldValue(key, canContinueResult.applyStateChanges[key]);
          });
        }

        // Prevent navigation if page says we can't continue
        if (!canContinueResult.canContinue) {
          event.preventDefault();
          // Store error if provided
          if (canContinueResult.error) {
            setCurrentErrors([{
              field: "_page",
              message: canContinueResult.error
            }]);
          }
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

    // Apply any state changes requested by the validator
    if (validationResult.applyStateChanges) {
      Object.keys(validationResult.applyStateChanges).forEach((key) => {
        setCurrentFieldValue(key, validationResult.applyStateChanges[key]);
      });
    }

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

    // After validation passes, check if page allows submission
    const updatedState = getCurrentPageValues();
    const canContinueResult = checkCanContinue(currentPage, updatedState);

    // Apply any state changes requested by canIContinue
    if (canContinueResult.applyStateChanges) {
      Object.keys(canContinueResult.applyStateChanges).forEach((key) => {
        setCurrentFieldValue(key, canContinueResult.applyStateChanges[key]);
      });
    }

    // Prevent submission if page says we can't continue
    if (!canContinueResult.canContinue) {
      // Store error if provided
      if (canContinueResult.error) {
        setCurrentErrors([{
          field: "_page",
          message: canContinueResult.error
        }]);
      }

      // Create event to notify submission prevented
      const event = {
        fromPageIndex: currentPageIndex,
        toPageIndex: currentPageIndex,
        defaultPrevented: true,
        validationResult: {
          isValid: true,
          errors: canContinueResult.error ? [{
            field: "_page",
            message: canContinueResult.error
          }] : []
        },
        preventDefault: function () {
          this.defaultPrevented = true;
        },
      };

      if (onPageChange) {
        onPageChange(event);
      }
      return; // Don't submit if page can't continue
    }

    if (onSubmit) {
      // Get final current state (after any validation/canContinue state changes)
      const finalCurrentState = getCurrentPageValues();
      const currentPageName = currentPage?.name || `page-${currentPageIndex}`;

      // Get all values and manually merge current page data
      // This is necessary because transferCurrentToPage is async and won't complete before onSubmit
      const allValues = getAllValues();
      const { _errors, ...currentDataWithoutErrors } = finalCurrentState;
      const formState = {
        ...allValues,
        [currentPageName]: {
          ...(allValues[currentPageName] || {}),
          ...currentDataWithoutErrors,
        },
      };

      // Transfer _current to page name to clean up state (async, happens after submit)
      transferCurrentToPage(currentPageName);

      onSubmit(formState);
    }
  };

  // FormContent must be stable across field-edit re-renders to prevent unmounting
  // (inline arrow functions create a new component type each render → focus loss)
  const FormContent = useCallback(
    () =>
      currentPage ? (
        <PageFormClient page={currentPage} pageIndex={currentPageIndex} />
      ) : null,
    [currentPage, currentPageIndex],
  );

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
