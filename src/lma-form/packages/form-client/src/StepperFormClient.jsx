import { useState } from "react";
import { PageFormClient } from "./PageFormClient";

/**
 * StepperFormClient - Renders a form with step-by-step page navigation
 *
 * A headless form renderer that manages navigation state and provides render props
 * for complete UI customization. You control where to place the form, navigation buttons,
 * page selectors, or any other UI elements.
 *
 * @param {Object} props
 * @param {Object} props.config - Form configuration with pages and fields
 * @param {number} [props.initialPage=0] - Initial page index to display
 * @param {Function} props.children - Render prop function that receives all form state and components
 *
 * @example
 * <StepperFormClient config={formConfig} initialPage={0}>
 *   {({ FormContent, pages, goToPage, goToNextPage, goToPreviousPage, currentPageIndex, totalPages, isFirstPage, isLastPage }) => (
 *     <div>
 *       <div className="page-tabs">
 *         {pages.map((page, i) => (
 *           <button key={i} onClick={() => goToPage(i)}>{page.name}</button>
 *         ))}
 *       </div>
 *       <FormContent />
 *       <button onClick={goToPreviousPage} disabled={isFirstPage}>Prev</button>
 *       <button onClick={goToNextPage} disabled={isLastPage}>Next</button>
 *     </div>
 *   )}
 * </StepperFormClient>
 */
export function StepperFormClient({ config, initialPage = 0, children }) {
  const pages = config?.pages || [];
  const [currentPageIndex, setCurrentPageIndex] = useState(initialPage);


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

  // Component to render the current form page
  const FormContent = () => {
    return currentPage ? (
      <PageFormClient page={currentPage} pageIndex={currentPageIndex} />
    ) : null;
  };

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
  };

  return children ? children(renderProps) : null;
}
