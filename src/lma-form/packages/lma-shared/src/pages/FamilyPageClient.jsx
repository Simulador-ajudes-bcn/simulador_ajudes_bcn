import { StandardPageClient, validateRequiredFields } from "form-client";

/**
 * FamilyPageClient - Custom page renderer for family-related forms
 *
 * This page type is designed for collecting information about families.
 * It extends the standard page behavior with custom rendering logic.
 */
export function FamilyPageClient({ page, pageIndex }) {
  // You can add custom logic here before rendering
  // For example: validation, data transformation, family member calculations, etc.

  // Custom wrapper or header for family pages
  return (
    <div className="family-page-wrapper">
      {/* You can add a custom header or introduction here */}
      <div className="family-page-header">
        {/* Add custom content for family pages, e.g., family composition summary */}
      </div>

      {/* Render fields using the standard behavior */}
      <StandardPageClient page={page} pageIndex={pageIndex} />

      {/* You can add a custom footer here */}
      <div className="family-page-footer">
        {/* Add custom content like family totals, relationships, etc. */}
      </div>
    </div>
  );
}

/**
 * Validation function for FamilyPageClient
 * Validates all required fields, respecting conditional visibility
 */
FamilyPageClient.validate = (currentState, page) => {
  return validateRequiredFields(page, currentState);
};
