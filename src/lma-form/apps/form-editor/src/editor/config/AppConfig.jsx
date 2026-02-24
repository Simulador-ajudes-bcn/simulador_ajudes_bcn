import { useGlobalState } from "../../state/context";
import { UPDATE_APP } from "../../state/messages";
import { Icon } from "../../shared/icons";

export function AppConfig() {
  const { state, dispatch } = useGlobalState();
  const app = state.form?.app || {};

  const handleChange = (key) => (e) => {
    dispatch({
      type: UPDATE_APP,
      payload: { app: { ...app, [key]: e.target.value } },
    });
  };

  return (
    <div className="config-app">
      <h3>
        <Icon name="gear" /> Configuració de l'aplicació
      </h3>
      <label>
        Base URL
        <input
          type="text"
          value={app.base_url || ""}
          onChange={handleChange("base_url")}
          placeholder="https://example.com"
        />
      </label>
      <label>
        Form path
        <input
          type="text"
          value={app.form_path || ""}
          onChange={handleChange("form_path")}
          placeholder="/forms"
        />
      </label>
      <label>
        i18n path
        <input
          type="text"
          value={app.i18n_path || ""}
          onChange={handleChange("i18n_path")}
          placeholder="/i18n"
        />
      </label>
    </div>
  );
}
