import { useCallback, useEffect } from "react";
import { RenderedText, HelpIconRenderer, getFieldProps, useAppContext } from "form-base";
import { useFormState } from "form-client";

/**
 * PatrimonyValuesField - Radio selector for patrimony values
 * Fetches values from API once and stores them in form state
 */
export function PatrimonyValuesField({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  const hasState = field._stateOnChange !== undefined;
  const value = field._stateValue;
  const onChange = field._stateOnChange;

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

  // Get fetched values from form state
  const currentPageValues = formState?.getCurrentPageValues() || {};
  const fetchedValues = currentPageValues._fetched?.[field.name] || [];

  // Fetch once if we don't have values yet
  useEffect(() => {
    if (onEditor) return;
    if (fetchedValues.length > 0) return;
    if (!appContext?.appConfig?.formWealthValuesUrl) return;
    if (!formState?.setCurrentFieldValue) return;

    const allValues = formState.getAllValues() || {};
    const numPeople = allValues["persones"]?._people?.length || 0;

    if (numPeople === 0) return;

    const baseUrl = appContext.appConfig.formWealthValuesUrl;
    const url = baseUrl.endsWith('/') ? `${baseUrl}${numPeople}` : `${baseUrl}/${numPeople}`;

    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        if (data.values && Array.isArray(data.values)) {
          const transformed = data.values.map((wealthValue) => ({
            value: wealthValue.id,
            label: {
              text: wealthValue.label,
              mode: "raw",
            },
          }));

          // Store in form state at _current._fetched[fieldname]
          const existingFetched = currentPageValues._fetched || {};
          formState.setCurrentFieldValue("_fetched", {
            ...existingFetched,
            [field.name]: transformed
          });
        }
      })
      .catch((error) => {
        console.error("[PatrimonyValuesField] Error fetching values:", error);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchedValues.length]);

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
            {fetchedValues.map((item, index) => (
              <div key={index} className="radio-option">
                <input
                  type="radio"
                  id={`${field.name}-${index}`}
                  name={field.name}
                  value={item.value}
                  checked={hasState && value && value.toString() === item.value.toString()}
                  onChange={hasState ? handleChange : undefined}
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
