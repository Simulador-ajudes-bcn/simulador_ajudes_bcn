import { useGlobalState } from "../../state/context";
import {
  createNewPage,
  activatePage,
  removePage,
  updatePageName,
} from "../actions/pages";
import { useNavigation } from "./navigation";

export const usePages = () => {
  const { dispatch, state } = useGlobalState();
  const { currentPageIdx } = useNavigation();

  const pages = state.form?.pages ?? [];
  const addPage = () => dispatch(createNewPage(pages));
  const changeActivePage = (index) => dispatch(activatePage(index));
  const removeCurrentPage = () => dispatch(removePage(pages, currentPageIdx));
  const updateCurrentPageName = (newName) =>
    dispatch(updatePageName(pages, currentPageIdx, newName));

  return {
    pages,
    addPage,
    changeActivePage,
    removeCurrentPage,
    updateCurrentPageName,
  };
};
