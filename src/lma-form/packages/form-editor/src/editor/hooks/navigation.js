import { useGlobalState } from "../../state/context";

export const useNavigation = () => {
  const { state } = useGlobalState();

  const currentConfig = state.navigation?.config;
  const currentPageIdx = state.navigation?.page ?? null;

  return {
    currentConfig,
    currentPageIdx,
  };
};
