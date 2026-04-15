import { useCallback, useMemo, useState, useEffect } from "react";
import { RenderedText, HelpIconRenderer, getFieldProps, evaluateOptionConditions, useAppContext } from "form-base";
import { useFormState } from "form-client";

/**
 * PatrimonyValuesField - Radio selector for patrimony values
 * In client mode, fetches values from API and appends them to configured items
 */
export function PatrimonyValuesField({ field, onEditor = false }) {
  const items = field.items || [];
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  // Use state management if provided by wrapper
  const hasState = field._stateOnChange !== undefined;
  const value = field._stateValue;
  const onChange = field._stateOnChange;
  const pageState = field._pageState || {};

  // Access app config and form state (only in client mode)
  const [fetchedValues, setFetchedValues] = useState([]);
  let appContext = null;
  let formState = null;

  if (!onEditor) {
    try {
      appContext = useAppContext();
      formState = useFormState();
    } catch (e) {
      console.warn("[PatrimonyValuesField] Could not access context:", e);
    }
  }

  // Fetch patrimony values from API
  useEffect(() => {
    if (onEditor || !appContext?.appConfig?.formPatrimonyValuesUrl) {
      return;
    }

    const allValues = formState?.getAllValues() || {};
    const personesPage = allValues["persones"];
    const numPeople = personesPage?._people?.length || 0;

    if (numPeople === 0) {
      return;
    }

    const url = `${appContext.appConfig.formPatrimonyValuesUrl}/${numPeople}`;

    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        if (data.values && Array.isArray(data.values)) {
          // Transform API response to our item format
          const transformed = data.values.map((wealthValue) => ({
            value: wealthValue.id,
            label: {
              text: wealthValue.label,
              mode: "raw",
            },
          }));
          setFetchedValues(transformed);
        }
      })
      .catch((error) => {
        console.error("[PatrimonyValuesField] Error fetching patrimony values:", error);
      });
  }, [onEditor, appContext, formState]);

  // Combine fetched values with configured items
  const allItems = useMemo(() => {
    return [...fetchedValues, ...items];
  }, [fetchedValues, items]);

  // Filter items based on conditions
  const visibleItems = useMemo(() => {
    // In editor mode, show all configured items
    if (onEditor) {
      return items;
    }

    // Filter combined items based on their conditions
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
