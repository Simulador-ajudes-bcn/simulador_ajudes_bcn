import { useGlobalState } from "../../state/context";
import { Icon, InputPairs } from "form-base";

export function AppConfig() {
  const { state } = useGlobalState();
  const app = state.app || {};
  const formBackendUrl = app.formBackendUrl || "";
  const i18nBackendUrl = app.formBackendI18n || "";

  return (
    <div className="config-app">
      <h3>
        <Icon name="gear" /> Configuració de l'aplicació
      </h3>
      <label>
        Form Backend URL
        <div>{ formBackendUrl }</div>
      </label>
      <label>
        i18n Backend Url
        <div>{ i18nBackendUrl }</div>
      </label>
      <h4>Configuració de paràmetres</h4>
      <InputPairs
        label="Parells de configuració"
        value={app.configPairs || []}
        onChange={(newPairs) => {
          // TODO: Add state update logic
        }}
      />
    </div>
  );
}
