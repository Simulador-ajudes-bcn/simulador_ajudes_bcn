import { createContext, useContext } from "react";

const AppContext = createContext(null);

export function AppProvider({ children, langs, language, cache, i18nContext, appConfig }) {
  const value = {
    langs,
    language,
    cache,
    i18nContext: i18nContext || [],
    appConfig: appConfig || {},
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => {
  return useContext(AppContext);
};
