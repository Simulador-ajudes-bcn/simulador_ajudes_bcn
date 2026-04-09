import "../styles/editor.css";
import { PagesList } from "./PagesList";
import { useEffect } from "react";
import { useGlobalState, GlobalStateProvider } from "../state/context";
import { FormServer as Server, AppProvider } from "form-base";
import { ConfigPanel } from "./ConfigPanel";
import { FieldsPanel } from "./FieldsPanel";
import { createNewState } from "./actions/state";
import { setFormUpdateCallback } from "../state/middleware";

/**
 * Internal FormEditor component that expects GlobalStateProvider context.
 * Handles config loading and renders the editor UI.
 */
function FormEditorInternal({ initialConfig, appConfig, onFormUpdate }) {
  const { state, dispatch } = useGlobalState();

  useEffect(() => {
    // Set the callback for form updates
    if (onFormUpdate) {
      setFormUpdateCallback(onFormUpdate);
    }
    return () => {
      // Clean up callback on unmount
      setFormUpdateCallback(null);
    };
  }, [onFormUpdate]);

  useEffect(() => {
    if (initialConfig) {
      // Use provided config
      dispatch(createNewState(initialConfig));
    } else {
      // Fetch from server (current behavior)
      const fetchConfig = async () => {
        try {
          const server = new Server(appConfig);
          const config = await server.getConfig();
          const i18nData = await server.getI18N();

          // Store the original i18n data
          config.app.langs = i18nData;

          // Create normalized cache for queries
          config.app.cache = {};
          config.app.language = "ca";
          for (const [key, value] of Object.entries(i18nData)) {
            const concatenated = [
              key,
              value?.ca || "",
              value?.es || "",
              value?.en || "",
            ].join(" ");
            config.app.cache[key] = concatenated
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "");
          }

          dispatch(createNewState(config));
        } catch (error) {
          console.error("Error fetching configuration:", error);
        }
      };
      fetchConfig();
    }
  }, [dispatch, initialConfig, appConfig]);

  // El layout de l'aplicació. view-panel i config-panel son les dues columnes.
  // La primera on es mostren les pàgines (PagesList) i els camps afegits al
  // formulari (FieldsPanel). La segona columna mostra la configuració de
  // l'element seleccionat (ConfigPanel).
  return (
    <AppProvider
      langs={state?.app?.langs}
      language={state?.app?.language}
      cache={state?.app?.cache}
      i18nContext={state?.form?.i18nContext}
    >
      <div className="form-editor-container">
        <div className="view-panel">
          <PagesList />
          <FieldsPanel />
        </div>
        <div className="config-panel">
          <ConfigPanel />
        </div>
      </div>
    </AppProvider>
  );
}

/**
 * FormEditor - Self-contained form editor component
 *
 * Can be used standalone or imported into other applications.
 * Includes its own GlobalStateProvider for state management.
 *
 * @param {Object} props
 * @param {Object} [props.initialConfig] - Optional initial form configuration
 *   If not provided, will fetch from Server.getConfig()
 * @param {Object} [props.appConfig] - Optional app configuration for FormServer
 * @param {string} [props.appConfig.formBackendUrl] - Form backend URL
 * @param {string} [props.appConfig.i18nBackendUrl] - i18n backend URL
 * @param {Function} [props.onFormUpdate] - Optional callback called when form is saved
 *   Receives { form, response } as parameter
 *
 * @example
 * // Standalone usage (fetches from server)
 * <FormEditor />
 *
 * @example
 * // With initial config
 * <FormEditor initialConfig={myConfig} />
 *
 * @example
 * // With app config
 * <FormEditor appConfig={{ formBackendUrl: "http://localhost:3000" }} />
 *
 * @example
 * // With update callback
 * <FormEditor onFormUpdate={({ form, response }) => console.log('Form updated!')} />
 */
export function FormEditor({ initialConfig, appConfig, onFormUpdate }) {
  return (
    <GlobalStateProvider appConfig={appConfig}>
      <FormEditorInternal
        initialConfig={initialConfig}
        appConfig={appConfig}
        onFormUpdate={onFormUpdate}
      />
    </GlobalStateProvider>
  );
}
