import "../styles/editor.css";
import { PagesList } from "./PagesList";
import { useEffect } from "react";
import { useGlobalState } from "../state/context";
import { Server } from "../shared";
import { ConfigPanel } from "./ConfigPanel";
import { FieldsPanel } from "./FieldsPanel";
import { createNewState } from "./actions/state";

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
