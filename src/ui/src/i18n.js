import i18n from "i18next";
import LngDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";
import { GET_API_URL } from "./config";

console.log(GET_API_URL)

function initializeI18n(store) {
  const lngDetector = new LngDetector();

  const languageDetectorOptions = {
    order: ["path"],
    fallbackLng: "ca",
    detection: {
      path: {
        lookupFromPathIndex: 0,
      },
    },
  };

  i18n
    .use(Backend)
    .use(lngDetector)
    .use(initReactI18next)
    .init({
      fallbackLng: "ca",
      detection: languageDetectorOptions,
      ns: ["translations"],
      defaultNS: "translations",
      debug: false,
      cleanCode: true,
      interpolation: {
        escapeValue: false,
      },
      backend: {
        loadPath: GET_API_URL + "/frontend/{{ns}}/{{lng}}",
        customHeaders: {
          // "x-ibm-client-id": client_id,
        },
      },
      react: {
        wait: true,
      },
    });

  store.dispatch({
    type: "TRANSLATION_LOADED",
  });

  /*
  setTimeout(function () {
    store.dispatch({
      type: "TRANSLATION_LOADED",
    });
  }, 1000);
  */
}

export { initializeI18n };
