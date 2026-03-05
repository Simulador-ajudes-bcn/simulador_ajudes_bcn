import "../styles/editor.css";
import { PagesList } from "./PagesList";
import { useEffect } from "react";
import { useGlobalState } from "../state/context";
import { Server } from "../shared";
import { ConfigPanel } from "./ConfigPanel";
import { FieldsPanel } from "./FieldsPanel";
import { createNewState } from "./actions/state";

/**
 * Component base del formulari. Obté la configuració actual per carregar-la i
 * mostra l'estructura del editor.
 */
export function FormEditor() {
  const { dispatch } = useGlobalState();

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const config = await Server.getConfig();
        dispatch(createNewState(config));
      } catch (error) {
        console.error("Error fetching configuration:", error);
      }
    };
    fetchConfig();
  }, [dispatch]);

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
