import { useState } from "react";
import { PageFormClient } from "./PageFormClient";
import { FormStateProvider, useFormState } from "./FormStateContext";

/**
 * FormClient - Renders a form based on configuration
 * A lightweight form renderer that displays all pages with state management.
 */
function FormClientContent({ config, onSubmit }) {
  const pages = config?.pages || [];
  const { getAllValues } = useFormState();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(getAllValues());
    }
  };

  return (
    <form className="form-client" onSubmit={handleSubmit}>
      {pages.map((page, pageIndex) => (
        <PageFormClient key={pageIndex} page={page} pageIndex={pageIndex} />
      ))}
      <button type="submit">Submit</button>
    </form>
  );
}

export function FormClient({ config, onSubmit, initialState = {} }) {
  return (
    <FormStateProvider initialState={initialState}>
      <FormClientContent config={config} onSubmit={onSubmit} />
    </FormStateProvider>
  );
}

/**
 * StepperFormClient - Renders a form with step-by-step page navigation
 * A headless form renderer that manages navigation state and provides render props.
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

  const goToPage = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < pages.length) {
      setCurrentPageIndex(pageIndex);
    }
  };

  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(getAllValues());
    }
  };

  const FormContent = () =>
    pages[currentPageIndex] ? (
      <PageFormClient
        page={pages[currentPageIndex]}
        pageIndex={currentPageIndex}
      />
    ) : null;

  return children?.({
    FormContent,
    pages,
    config,
    goToPage,
    goToNextPage,
    goToPreviousPage,
    currentPageIndex,
    currentPage: pages[currentPageIndex],
    totalPages: pages.length,
    isFirstPage: currentPageIndex === 0,
    isLastPage: currentPageIndex === pages.length - 1,
    handleSubmit,
    getAllValues,
  });
}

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
