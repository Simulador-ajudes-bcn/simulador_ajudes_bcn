import { useState } from "react";
import { PageFormClient } from "./PageFormClient";
import { FormStateProvider, useFormState } from "./FormStateContext";

/**
 * StepperFormClientContent - Internal component that uses form state
 */
function StepperFormClientContent({
  config,
  initialPage = 0,
  children,
  onSubmit,
}) {
  const pages = config?.pages || [];
  const [currentPageIndex, setCurrentPageIndex] = useState(initialPage);
  const { getAllValues } = useFormState();

  // Method to navigate to a specific page by index
  const goToPage = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < pages.length) {
      setCurrentPageIndex(pageIndex);
    }
  };

  // Method to go to the next page
  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  // Method to go to the previous page
  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const currentPage = pages[currentPageIndex];
  const isFirstPage = currentPageIndex === 0;
  const isLastPage = currentPageIndex === pages.length - 1;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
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
 * @param {Object} [props.initialState={}] - Initial form state { pageIndex: { fieldName: value } }
 * @param {Function} [props.onSubmit] - Optional submit handler, receives form state
 *
 * @example
 * <StepperFormClient config={formConfig} initialPage={0} initialState={{ 0: { name: "John" } }}>
 *   {({ FormContent, pages, goToPage, goToNextPage, goToPreviousPage, currentPageIndex, totalPages, isFirstPage, isLastPage, handleSubmit, getAllValues }) => (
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
  onSubmit,
}) {
  return (
    <FormStateProvider initialState={initialState}>
      <StepperFormClientContent
        config={config}
        initialPage={initialPage}
        onSubmit={onSubmit}
      >
        {children}
      </StepperFormClientContent>
    </FormStateProvider>
  );
}
