import { PageFormClient } from "./PageFormClient";

/**
 * FormClient - Renders a form based on configuration
 *
 * A lightweight form renderer that displays forms created in the editor.
 * Uses the field registry from form-base to render fields.
 *
 * @param {Object} props
 * @param {Object} props.config - Form configuration with pages and fields
 * @param {Function} [props.onSubmit] - Optional submit handler
 *
 * @example
 * <FormClient config={formConfig} onSubmit={handleSubmit} />
 */
export function FormClient({ config, onSubmit }) {
  const pages = config?.pages || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      const formData = new FormData(e.target);
      onSubmit(Object.fromEntries(formData));
    }
  };

  return (
    <div className="form-client">
      <form onSubmit={handleSubmit}>
        {pages.map((page, pageIndex) => (
          <PageFormClient key={pageIndex} page={page} pageIndex={pageIndex} />
        ))}
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}
