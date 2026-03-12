// import { useGlobalState } from "../../state/context";
// import { UPDATE_APP } from "../../state/messages";
import { Icon } from "form-base";

export function AppConfig() {
  // const { state, dispatch } = useGlobalState();
  // const app = state.form?.app || {};
  const formBackendUrl = import.meta.env.FORM_BACKEND_URL;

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
        i18n path
        <div></div>
      </label>
    </div>
  );
}
