import { useGlobalState } from "../../state/context";
import { Icon, InputPairs } from "form-base";
import { UPDATE_APP } from "../../state/messages";

export function AppConfig() {
  const { state, dispatch } = useGlobalState();
  const app = state.app || {};
  const formBackendUrl = app.formBackendUrl || "";
  const i18nBackendUrl = app.formBackendI18n || "";
  const language = app.language || "ca";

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
      <label>
        Idioma
        <div className="language-selector">
          {["ca", "es", "en"].map((lang) => (
            <button
              key={lang}
              className={language === lang ? "active" : ""}
              onClick={() => {
                dispatch({
                  type: UPDATE_APP,
                  payload: { app: { ...app, language: lang } },
                });
              }}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </label>
    </div>
  );
}
