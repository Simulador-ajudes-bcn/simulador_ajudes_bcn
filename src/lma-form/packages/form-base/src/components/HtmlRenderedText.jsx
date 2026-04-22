import { useAppContext } from "../context/AppContext";
import { RAW, I18N } from "../constants";

export function HtmlRenderedText({ text, mode, fallback = "" }) {
  const appContext = useAppContext();

  let content;

  // If mode is RAW or not specified, return text as-is
  if (mode === RAW || mode === undefined || mode === null) {
    content = text || fallback;
  } else if (mode === I18N && appContext?.langs && appContext?.language) {
    const i18nContext = appContext.i18nContext || [];
    const language = appContext.language;

    // Build fallback key chain
    const keysToTry = [];

    if (i18nContext.length > 0) {
      // First: key_context1_context2_context3 (all contexts joined)
      keysToTry.push(`${text}_${i18nContext.join("_")}`);

      // Then: key_context1, key_context2, key_context3 (each individual context)
      i18nContext.forEach((ctx) => {
        keysToTry.push(`${text}_${ctx}`);
      });
    }

    // Last: just the key
    keysToTry.push(text);

    // Try each key in order until we find a translation
    content = text || fallback;
    for (const key of keysToTry) {
      const langData = appContext.langs[key];
      if (langData && langData[language]) {
        content = langData[language];
        break;
      }
    }
  } else {
    content = text || fallback;
  }
  console.log(content);

  return <span dangerouslySetInnerHTML={{ __html: content }} />;
}
