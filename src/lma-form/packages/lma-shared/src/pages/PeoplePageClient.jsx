import { StandardPageClient, validateRequiredFields } from "form-client";

/**
 * PeoplePageClient - Custom page renderer for people-related forms
 *
 * This page type is designed for collecting information about people.
 * It extends the standard page behavior with custom rendering logic.
 */
export function PeoplePageClient({ page, pageIndex }) {
  // You can add custom logic here before rendering
  // For example: validation, data transformation, etc.

  // Custom wrapper or header for people pages
  return (
    <div className="people-page-wrapper">
      {/* You can add a custom header or introduction here */}
      <div className="people-page-header">
        {/* Add custom content for people pages, e.g., instructions */}
      </div>

      {/* Render fields using the standard behavior */}
      <StandardPageClient page={page} pageIndex={pageIndex} />

      {/* You can add a custom footer here */}
      <div className="people-page-footer">
        {/* Add custom content like totals, summaries, etc. */}
      </div>
    </div>
  );
}

/**
 * Validation function for PeoplePageClient
 * Validates all required fields, respecting conditional visibility
 */
PeoplePageClient.validate = (currentState, page) => {
  return validateRequiredFields(page, currentState);
};
