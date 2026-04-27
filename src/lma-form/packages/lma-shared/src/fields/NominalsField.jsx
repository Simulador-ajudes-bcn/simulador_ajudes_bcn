import { useCallback, useMemo } from "react";
import { RenderedText } from "form-base";
import { HelpIconRenderer } from "form-base";
import { getFieldProps } from "form-base";
import { evaluateOptionConditions } from "form-base";
import { useFormState } from "form-client";

/**
 * NominalsField - Radio selector that automatically adds options for people aged 18+
 * In editor mode: behaves like a normal radio selector
 * In client mode: prepends options from "persones" page where edat >= 18
 */
export function NominalsField({ field, onEditor = false }) {
  const items = field.items || [];
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const value = field._stateValue;
  const onChange = field._stateOnChange;
  const pageState = field._pageState || {};

  // Access form state to get persones list (only in client mode)
  let allValues = {};
  if (!onEditor) {
    try {
      const formState = useFormState();
      allValues = formState.getAllValues();
    } catch (e) {
      // If useFormState fails (not in form context), continue without it
      console.warn("[NominalsField] Could not access form state:", e);
    }
  }

  // Get people aged 18+ from persones page
  const legalAgePeople = useMemo(() => {
    if (onEditor) return [];

    const personesPage = allValues["persones"];
    if (!personesPage || !personesPage._people) return [];

    return personesPage._people
      .filter((person) => {
        const edat = person.data?.edat;
        return edat !== undefined && edat !== null && edat >= 18;
      })
      .map((person) => ({
        value: person.data?.nom || `Persona ${person.index + 1}`,  // FIXME: This is wrong. It must be person.data?.id, however, it seems id's are created when sending not when storing the person into the form, so we cannot access to that value now
        label: {
          text: person.data?.nom || `Persona ${person.index + 1}`,
          mode: "raw",
        },
      }));
  }, [allValues, onEditor]);

  // Combine legal age people with configured items
  const allItems = useMemo(() => {
    return [...legalAgePeople, ...items];
  }, [legalAgePeople, items]);

  // Filter items based on conditions
  const visibleItems = useMemo(() => {
    // In editor mode, show all configured items (not the dynamic ones)
    if (onEditor) {
      return items;
    }

    // Filter items based on their conditions
    return allItems.filter((item) => {
      return evaluateOptionConditions(item.conditions, pageState);
    });
  }, [allItems, items, pageState, onEditor]);

  const handleChange = useCallback(
    (e) => {
      if (onChange) {
        onChange(e.target.value);
      }
    },
    [onChange],
  );

  return (
    <>
      <div className={onEditor ? "" : "radio-selector"}>
        <fieldset>
          <legend>
            <RenderedText
              text={field.label?.text}
              mode={field.label?.mode}
              fallback="Etiqueta"
            />
          </legend>
          <div className="radio-selector-options">
            {visibleItems.map((item, index) => (
              <div key={index} className="radio-option">
                <input
                  type="radio"
                  id={`${field.name}-${index}`}
                  name={field.name}
                  value={item.value}
                  {...(hasState
                    ? { checked: value === item.value, onChange: handleChange }
                    : {})}
                  {...fieldProps}
                />
                <label htmlFor={`${field.name}-${index}`}>
                  <RenderedText
                    text={item.label?.text}
                    mode={item.label?.mode}
                    fallback={item.value}
                  />
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
      <HelpIconRenderer helpConfig={helpConfig} onEditor={onEditor} />
    </>
  );
}
