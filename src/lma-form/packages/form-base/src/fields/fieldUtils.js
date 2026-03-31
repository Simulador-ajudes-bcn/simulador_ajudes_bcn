/**
 * Generates props for field elements from field configuration
 * Includes CSS classes and data attributes from customPairs
 *
 * @param {Object} field - The field configuration
 * @returns {Object} Props object with className and data-* attributes
 */
export function getFieldProps(field) {
  const props = {};

  // Add CSS classes if defined
  if (field.css_classes) {
    props.className = field.css_classes;
  }

  // Add data attributes from customPairs
  if (field.customPairs && Array.isArray(field.customPairs)) {
    field.customPairs.forEach(([key, value]) => {
      if (key && key.trim()) {
        // Convert key to valid data attribute name (lowercase, replace spaces with hyphens)
        const dataKey = `data-${key.trim().toLowerCase().replace(/\s+/g, "-")}`;
        props[dataKey] = value;
      }
    });
  }

  return props;
}
