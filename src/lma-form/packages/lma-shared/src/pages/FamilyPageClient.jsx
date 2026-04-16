import { useEffect } from "react";
import { StandardPageClient, validateRequiredFields, useFormState } from "form-client";
import { I18N, RAW, useAppContext } from "form-base";

/**
 * FamilyPageClient - Custom page renderer for family-related forms
 *
 * This page type is designed for collecting information about families.
 * It extends the standard page behavior with custom rendering logic.
 * Dynamically adds guardian/custody fields for minors (age < 18).
 */
export function FamilyPageClient({ page, pageIndex }) {
  const { getAllValues, getCurrentPageValues, setCurrentFieldValue } = useFormState();
  const allValues = getAllValues();
  const currentPageValues = getCurrentPageValues();
  const appContext = useAppContext();

  // Get people data from the persones page
  const people = allValues["persones"]?._people || [];

  // Get translation for guardian label
  const language = appContext?.language || "ca";
  const guardianLabelKey = "qui_te_la_guardia_i_custodia";
  const guardianLabelTranslated = appContext?.langs?.[guardianLabelKey]?.[language] || guardianLabelKey;

  // Create guardian/custody fields for all minors (age < 18)
  const guardianFields = [];

  people.forEach((person, personIndex) => {
    const personAge = person.data?.edat;

    // Only add guardian fields if person is under 18
    if (personAge && personAge < 18) {
      const personName = person.data?.nom || `Persona ${personIndex + 1}`;

      // Get all people over 12 years old for guardian options
      const potentialGuardians = people
        .map((p, idx) => ({
          index: idx,
          name: p.data?.nom,
          age: p.data?.edat
        }))
        .filter(p => p.age && p.age > 12 && p.name);

      // Get selected guardian 1 value for this person
      const guardian1Value = currentPageValues[`guardia_custodia_${personIndex}_1`];

      // First guardian selector
      const guardian1Options = [
        ...potentialGuardians.map(p => ({
          value: `person_${p.index}`,
          label: { text: p.name, mode: RAW }
        })),
        {
          value: "no_conviu",
          label: { text: "una_persona_que_no_conviu", mode: I18N }
        }
      ];

      guardianFields.push({
        type: "radio-selector",
        name: `guardia_custodia_${personIndex}_1`,
        label: {
          text: `${guardianLabelTranslated} ${personName} (1)`,
          mode: RAW
        },
        items: guardian1Options
      });

      // Second guardian selector (exclude the one selected in first)
      const guardian2Options = [
        ...potentialGuardians
          .filter(p => `person_${p.index}` !== guardian1Value)
          .map(p => ({
            value: `person_${p.index}`,
            label: { text: p.name, mode: RAW }
          })),
        {
          value: "no_conviu",
          label: { text: "una_persona_que_no_conviu", mode: I18N }
        },
        {
          value: "ningu_mes",
          label: { text: "ningu_mes", mode: I18N }
        }
      ];

      guardianFields.push({
        type: "radio-selector",
        name: `guardia_custodia_${personIndex}_2`,
        label: {
          text: `${guardianLabelTranslated} ${personName} (2)`,
          mode: RAW
        },
        items: guardian2Options
      });
    }
  });

  // Calculate can_be_monoparental and can_be_nombrosa
  useEffect(() => {
    // can_be_monoparental: true if any guardian_2 field has "ningu_mes" selected
    const hasNinguMes = people.some((_person, personIndex) => {
      const guardian2Value = currentPageValues[`guardia_custodia_${personIndex}_2`];
      return guardian2Value === "ningu_mes";
    });
    setCurrentFieldValue("can_be_monoparental", hasNinguMes);

    // can_be_nombrosa: true if there are more than 3 people in the family
    const isNombrosa = people.length > 3;
    setCurrentFieldValue("can_be_nombrosa", isNombrosa);
  }, [people, currentPageValues, setCurrentFieldValue]);

  // Create modified page with guardian fields prepended (at the beginning)
  const pageWithGuardians = guardianFields.length > 0 ? {
    ...page,
    fields: [...guardianFields, ...(page.fields || [])]
  } : page;

  // Custom wrapper or header for family pages
  return (
    <div className="family-page-wrapper">
      {/* You can add a custom header or introduction here */}
      <div className="family-page-header">
        {/* Add custom content for family pages, e.g., family composition summary */}
      </div>

      {/* Render fields using the standard behavior */}
      <StandardPageClient page={pageWithGuardians} pageIndex={pageIndex} />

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
