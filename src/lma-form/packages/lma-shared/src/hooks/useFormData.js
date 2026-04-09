import { useState, useEffect } from "react";
import { back2front } from "../parsers";

/**
 * Custom hook to fetch form configuration and i18n data
 * @param {Object} options
 * @param {string} options.formBackendUrl - URL to fetch form configuration
 * @param {string} [options.i18nBackendUrl] - Optional URL to fetch i18n data
 * @param {string} [options.simulationLoadUrl] - Optional URL to load simulation data
 * @param {string} [options.simulationIdentifier] - Optional simulation identifier
 * @param {Object} [options.initialFormState] - Optional initial form state
 * @returns {Object} - { config, langs, loadedFormState, loading, error }
 */
export function useFormData({
  formBackendUrl,
  i18nBackendUrl = null,
  simulationLoadUrl = null,
  simulationIdentifier = null,
  initialFormState = {},
}) {
  const [config, setConfig] = useState(null);
  const [langs, setLangs] = useState(null);
  const [loadedFormState, setLoadedFormState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch form configuration
        const formResponse = await fetch(formBackendUrl);
        if (!formResponse.ok) {
          throw new Error("Failed to fetch form configuration");
        }
        const formData = await formResponse.json();
        setConfig(formData);

        // Fetch i18n data if URL is configured
        if (i18nBackendUrl) {
          const i18nResponse = await fetch(i18nBackendUrl);
          if (i18nResponse.ok) {
            const i18nData = await i18nResponse.json();
            setLangs(i18nData);
          }
        }

        // Fetch simulation data if identifier exists and no initial form state provided
        const shouldLoadSimulation =
          simulationIdentifier &&
          simulationLoadUrl &&
          (!initialFormState || Object.keys(initialFormState).length === 0);

        if (shouldLoadSimulation) {
          const simulationUrl = `${simulationLoadUrl}/${simulationIdentifier}`;
          const simulationResponse = await fetch(simulationUrl);
          if (simulationResponse.ok) {
            const simulationData = await simulationResponse.json();
            console.log("Loaded simulation data", simulationData);
            const parsedSimulationData = back2front(simulationData);
            setLoadedFormState(parsedSimulationData);
          } else {
            console.warn(
              `Failed to load simulation data from ${simulationUrl}`,
            );
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [formBackendUrl, i18nBackendUrl, simulationLoadUrl, simulationIdentifier]);

  return {
    config,
    langs,
    loadedFormState,
    loading,
    error,
  };
}
