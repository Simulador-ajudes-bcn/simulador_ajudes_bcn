import { useAppContext } from "../context/AppContext";
import { RAW, I18N } from "../constants";

export function RenderedText({ text, mode, fallback = "" }) {
  const appContext = useAppContext();

  // If mode is RAW or not specified, return text as-is
  if (mode === RAW || mode === undefined || mode === null) {
    return text || fallback;
  }

  // If mode is I18N, look up the text in langs
  if (mode === I18N && appContext?.langs && appContext?.language) {
    const langData = appContext.langs[text];
    if (langData && langData[appContext.language]) {
      return langData[appContext.language];
    }
    // Fallback to text key if not found
    return text || fallback;
  }

  // Default fallback
  return text || fallback;
}
