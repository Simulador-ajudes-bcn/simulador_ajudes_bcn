import { useGlobalState } from "../../state/context";
import { useNavigation } from "./navigation";

export const useForm = () => {
  const { state } = useGlobalState();
  const { currentPageIdx } = useNavigation();

  const currentPage = currentPageIdx ? state.form.pages[currentPageIdx] : null;
  const getPageByIndex = (index) =>
    index < state.form.pages.length ? state.form.pages[index] : null;

  return {
    currentPage,
    getPageByIndex,
  };
};
