import { useGlobalState } from "../../state/context";
import { UPDATE_APP } from "../../state/messages";
import { Icon } from "../../shared/icons";

export function AppConfig() {
  const { state, dispatch } = useGlobalState();
  const app = state.form?.app || {};

  const envBaseUrl = import.meta.env.EDITOR_BASE_URL;

  const handleChange = (key) => (e) => {
    const updates = { [key]: e.target.value };

    // Don't change base_url if it's set via environment variable
    if (envBaseUrl && key !== "base_url") {
      updates.base_url = envBaseUrl;
    }

    dispatch({
      type: UPDATE_APP,
      payload: { app: { ...app, ...updates } },
    });
  };

  return (
    <div className="config-app">
      <h3>
        <Icon name="gear" /> Configuració de l'aplicació
      </h3>
      {envBaseUrl ? (
        <label>
          Base URL
          <div>{envBaseUrl}</div>
        </label>
      ) : (
        <label>
          Base URL
          <input
            type="text"
            value={app.base_url || ""}
            onChange={handleChange("base_url")}
            placeholder="https://example.com"
          />
        </label>
      )}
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
