import "../styles/editor.css";
import { PagesList } from "./PagesList";
import { useEffect } from "react";
import { useGlobalState, GlobalStateProvider } from "../state/context";
import { FormServer as Server } from "form-base";
import { ConfigPanel } from "./ConfigPanel";
import { FieldsPanel } from "./FieldsPanel";
import { createNewState } from "./actions/state";

/**
 * Internal FormEditor component that expects GlobalStateProvider context.
 * Handles config loading and renders the editor UI.
 */
function FormEditorInternal({ initialConfig }) {
  const { dispatch } = useGlobalState();

  useEffect(() => {
    if (initialConfig) {
      // Use provided config
      dispatch(createNewState(initialConfig));
    } else {
      // Fetch from server (current behavior)
      const fetchConfig = async () => {
        try {
          const server = new Server();
          const config = await server.getConfig();
          dispatch(createNewState(config));
        } catch (error) {
          console.error("Error fetching configuration:", error);
        }
      };
      fetchConfig();
    }
  }, [dispatch, initialConfig]);

  // El layout de l'aplicació. view-panel i config-panel son les dues columnes.
  // La primera on es mostren les pàgines (PagesList) i els camps afegits al
  // formulari (FieldsPanel). La segona columna mostra la configuració de
  // l'element seleccionat (ConfigPanel).
  return (
    <div className="form-editor-container">
      <div className="view-panel">
        <PagesList />
        <FieldsPanel />
      </div>
      <div className="config-panel">
        <ConfigPanel />
      </div>
    </div>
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
 *
 * @example
 * // Standalone usage (fetches from server)
 * <FormEditor />
 *
 * @example
 * // With initial config
 * <FormEditor initialConfig={myConfig} />
 */
export function FormEditor({ initialConfig }) {
  return (
    <GlobalStateProvider>
      <FormEditorInternal initialConfig={initialConfig} />
    </GlobalStateProvider>
  );
}
