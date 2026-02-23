import { useGlobalState } from "../../state/context";
import {
  activateField,
  addNewFieldInIndex,
  removeFieldByIndex,
  exchangeFieldInIndex,
  updateFieldsOrder,
} from "../actions/fields";

export const useFormFields = () => {
  const { dispatch, state } = useGlobalState();

  const currentPageIdx = state.navigation?.page ?? -1;
  const pages = state?.form?.pages ?? [];
  const currentPage = currentPageIdx === -1 ? null : pages[currentPageIdx];
  const currentPageFields = currentPage === null ? [] : currentPage.fields;
  const addNewField = (index) =>
    dispatch(addNewFieldInIndex(pages, currentPageIdx, index));
  const removeField = (index) =>
    dispatch(removeFieldByIndex(pages, currentPageIdx, index));
  const exchangeField = (index, field) =>
    dispatch(exchangeFieldInIndex(pages, currentPageIdx, index, field));
  const moveField = (fromIndex, toIndex) =>
    dispatch(updateFieldsOrder(pages, currentPageIdx, fromIndex, toIndex));
  const selectField = (index) => dispatch(activateField(index));

  return {
    currentPageFields,
    addNewField,
    currentPageIdx,
    currentPage,
    removeField,
    exchangeField,
    moveField,
    selectField,
  };
};
