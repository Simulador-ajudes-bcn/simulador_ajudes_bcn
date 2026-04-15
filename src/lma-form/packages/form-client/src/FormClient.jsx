import { PageFormClient } from "./PageFormClient";
import { FormStateProvider, useFormState } from "./FormStateContext";

/**
 * FormClientContent - Internal component that uses form state
 */
function FormClientContent({ config, onSubmit }) {
  const pages = config?.pages || [];
  const { getAllValues } = useFormState();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      const formState = getAllValues();
      onSubmit(formState);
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

/**
 * FormClient - Renders a form based on configuration
 *
 * A lightweight form renderer that displays forms created in the editor.
 * Uses the field registry from form-base to render fields.
 * Provides state management for field values organized by page and field name.
 *
 * @param {Object} props
 * @param {Object} props.config - Form configuration with pages and fields
 * @param {Function} [props.onSubmit] - Optional submit handler, receives form state
 * @param {Object} [props.initialState={}] - Initial form state { pageName: { fieldName: value } }
 *
 * @example
 * <FormClient
 *   config={formConfig}
 *   onSubmit={(formState) => console.log(formState)}
 *   initialState={{ "page-1": { name: "John" } }}
 * />
 */
export function FormClient({ config, onSubmit, initialState = {} }) {
  return (
    <FormStateProvider initialState={initialState}>
      <FormClientContent config={config} onSubmit={onSubmit} />
    </FormStateProvider>
  );
}
