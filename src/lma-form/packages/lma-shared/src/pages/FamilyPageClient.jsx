import { useEffect, useMemo, useRef } from "react";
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

  // Create a stable representation of people data for memoization
  const peopleKey = useMemo(() => {
    return JSON.stringify(people.map(p => ({
      edat: p.data?.edat,
      nom: p.data?.nom
    })));
  }, [people]);

  // Extract only guardian1 values (to detect when they change)
  const guardian1ValuesKey = useMemo(() => {
    const values = people.map((_, idx) =>
      currentPageValues[`guardia_custodia_${idx}_1`]
    );
    return JSON.stringify(values);
  }, [people.length, currentPageValues]);

  // Create guardian/custody fields for all minors (age < 18)
  const guardianFields = useMemo(() => {
    const fields = [];
    const guardian1Values = JSON.parse(guardian1ValuesKey);

    people.forEach((person, personIndex) => {
      const personAge = parseInt(person.data?.edat);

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
        const guardian1Value = guardian1Values[personIndex];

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

        fields.push({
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

        fields.push({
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

    return fields;
  }, [peopleKey, guardianLabelTranslated, guardian1ValuesKey]);

  // Extract only guardian2 field values (not entire currentPageValues)
  const guardian2ValuesStr = useMemo(() => {
    const values = people.map((_, idx) =>
      currentPageValues[`guardia_custodia_${idx}_2`]
    );
    return JSON.stringify(values);
  }, [people.length, currentPageValues]);

  // Calculate and sync can_be_monoparental and can_be_nombrosa
  useEffect(() => {
    const guardian2Values = JSON.parse(guardian2ValuesStr);
    const canBeMonoparental = guardian2Values.some(value => value === "ningu_mes");
    const canBeNombrosa = people.length > 3;

    // Only update if values actually changed from current state
    if (currentPageValues.can_be_monoparental !== canBeMonoparental) {
      setCurrentFieldValue("can_be_monoparental", canBeMonoparental);
    }

    if (currentPageValues.can_be_nombrosa !== canBeNombrosa) {
      setCurrentFieldValue("can_be_nombrosa", canBeNombrosa);
    }
  }, [guardian2ValuesStr, people.length]);

  // Create modified page with guardian fields prepended (at the beginning)
  // Memoized to maintain stable object identity
  const pageWithGuardians = useMemo(() => {
    return guardianFields.length > 0 ? {
      ...page,
      fields: [...guardianFields, ...(page.fields || [])]
    } : page;
  }, [page, guardianFields]);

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
