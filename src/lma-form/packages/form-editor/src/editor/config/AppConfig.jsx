import { useState } from "react";
import { useGlobalState } from "../../state/context";
import { Icon } from "form-base";
import { UPDATE_APP, UPDATE_I18N_CONTEXT } from "../../state/messages";

export function AppConfig() {
  const { state, dispatch } = useGlobalState();
  const app = state.app || {};
  const formBackendUrl = app.formBackendUrl || "";
  const i18nBackendUrl = app.formBackendI18n || "";
  const language = app.language || "ca";
  const i18nContext = state.form?.i18nContext || [];

  // Local state to allow typing spaces
  const [i18nContextInput, setI18nContextInput] = useState(
    i18nContext.join(" "),
  );

  const updateContext = () => {
    // Split by spaces and filter out empty strings when input loses focus
    const contextArray = i18nContextInput
      .split(" ")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    dispatch({
      type: UPDATE_I18N_CONTEXT,
      payload: { i18nContext: contextArray },
    });
  };

  const onChange = (e) => {
    setI18nContextInput(e.target.value);
  };

  return (
    <div className="config-app">
      <h3>
        <Icon name="gear" /> Configuració de l'aplicació
      </h3>
      <label>
        Form Backend URL
        <div>{formBackendUrl}</div>
      </label>
      <label>
        i18n Backend Url
        <div>{i18nBackendUrl}</div>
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
      <label>
        Context i18n
        <input
          type="text"
          value={i18nContextInput}
          onChange={onChange}
          onBlur={updateContext}
          placeholder="Exemple: third feminine"
        />
      </label>
    </div>
  );
}
