import { createContext, useContext } from "react";

const AppContext = createContext(null);

export function AppProvider({ children, langs, language, cache }) {
  const value = {
    langs,
    language,
    cache,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => {
  return useContext(AppContext);
};
