import { useGlobalState } from "../../state/context";
import {
  activateField,
  addNewFieldInIndex,
  removeFieldByIndex,
  exchangeFieldInIndex,
  updateFieldsOrder,
  addNewFieldInGroup,
  removeFieldFromGroup,
  exchangeFieldInGroup,
  updateGroupFieldsOrder,
  activateGroupField,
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

  // Group field actions
  const addNewFieldToGroup = (groupIndex, fieldIndex) =>
    dispatch(addNewFieldInGroup(pages, currentPageIdx, groupIndex, fieldIndex));
  const removeFieldFromGroupAtIndex = (groupIndex, fieldIndex) =>
    dispatch(
      removeFieldFromGroup(pages, currentPageIdx, groupIndex, fieldIndex),
    );
  const exchangeFieldInGroupAtIndex = (groupIndex, fieldIndex, field) =>
    dispatch(
      exchangeFieldInGroup(
        pages,
        currentPageIdx,
        groupIndex,
        fieldIndex,
        field,
      ),
    );
  const moveFieldInGroup = (groupIndex, fromIndex, toIndex) =>
    dispatch(
      updateGroupFieldsOrder(
        pages,
        currentPageIdx,
        groupIndex,
        fromIndex,
        toIndex,
      ),
    );
  const selectGroupField = (groupIndex, fieldIndex) =>
    dispatch(activateGroupField(groupIndex, fieldIndex));

  return {
    currentPageFields,
    addNewField,
    currentPageIdx,
    currentPage,
    removeField,
    exchangeField,
    moveField,
    selectField,
    addNewFieldToGroup,
    removeFieldFromGroupAtIndex,
    exchangeFieldInGroupAtIndex,
    moveFieldInGroup,
    selectGroupField,
  };
};
