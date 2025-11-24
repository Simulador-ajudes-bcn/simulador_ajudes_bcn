import i18n from "i18next";
import LngDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";
import { API_URL } from "./config";

function initializeI18n(store) {
  const lngDetector = new LngDetector();

  const languageDetectorOptions = {
    order: ["", "path"],
    checkWhitelist: true,
    whitelist: ["ca", "es", "en"],
    detection: {
      path: {
        lookupFromPathIndex: 0,
      }
    }
  };

  i18n
    .use(Backend)
    .use(lngDetector)
    .use(initReactI18next)
    .init({
      fallbackLng: "ca",
      detection: languageDetectorOptions,
      // have a common namespace used around the full app
      ns: ["translations"], // 'dashboard'],
      defaultNS: "translations",

      debug: false,

      interpolation: {
        escapeValue: false, // not needed for react!!
      },
      backend: {
        // for all available options read the backend's repository readme file
        loadPath: API_URL + "/frontend/{{ns}}/{{lng}}",
      },
      react: {
        wait: true,
      },
    });

  setTimeout(function () {
    store.dispatch({
      type: "TRANSLATION_LOADED",
    });
  }, 1000);
}

export { initializeI18n };
