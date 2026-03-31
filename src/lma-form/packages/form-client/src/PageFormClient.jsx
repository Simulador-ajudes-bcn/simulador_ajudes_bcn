import { getFieldRenderer } from "form-base";

/**
 * PageFormClient - Renders a single page from a form
 *
 * A container component that renders all fields for a specific page.
 * Uses the field registry from form-base to render individual fields.
 *
 * @param {Object} props
 * @param {Object} props.page - Page configuration with name and fields
 * @param {number} [props.pageIndex] - Optional index of the page for key generation
 *
 * @example
 * <PageFormClient page={pageConfig} pageIndex={0} />
 */
export function PageFormClient({ page, pageIndex }) {
  const pageClasses = `form-page${page.css_classes ? ` ${page.css_classes}` : ""}`;

  return (
    <div className={pageClasses}>
      <h2>{page.name}</h2>
      {page.fields?.map((field, fieldIndex) => {
        const Renderer = getFieldRenderer(field.type);
        if (!Renderer) return null;

        const fieldClasses = `form-field field-${field.type}${field.name ? ` field-${field.name}` : ""}${field.css_classes ? ` ${field.css_classes}` : ""}`;

        return (
          <div key={fieldIndex} className={fieldClasses}>
            <Renderer field={field} />
          </div>
        );
      })}
    </div>
  );
}
