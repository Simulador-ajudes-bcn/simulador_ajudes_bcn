import {
  ACTIVATE_FIELD,
  ADD_NEW_FIELD,
  UPDATE_FIELDS,
  UPDATE_TMP_FIELDS,
} from "../../state/messages";
import { v4 as uuidv4 } from "uuid";

export function addNewFieldInIndex(pages, pageIdx, fieldIdx) {
  const newField = {
    id: uuidv4(),
    type: "chooser",
    avoidPersistence: true,
  };
  let page = pages[pageIdx];

  page.fields.splice(fieldIdx, 0, newField);
  page.fields = [...page.fields];

  return {
    type: ADD_NEW_FIELD,
    payload: { pages: [...pages] },
  };
}

export function removeFieldByIndex(pages, pageIdx, fieldIdx) {
  let page = pages[pageIdx];
  let field = pages[pageIdx].fields[fieldIdx];

  page.fields = page.fields.filter((f, idx) => idx != fieldIdx);

  const message = field.avoidPersistence ? UPDATE_TMP_FIELDS : UPDATE_FIELDS;
  return {
    type: message,
    payload: { pages: [...pages] },
  };
}

export function exchangeFieldInIndex(pages, pageIdx, fieldIdx, newField) {
  let currentPage = { ...pages[pageIdx] };
  currentPage.fields = currentPage.fields.map((f, idx) =>
    idx === fieldIdx ? newField : f,
  );
  const newPages = pages.map((page, currentIdx) =>
    pageIdx === currentIdx ? currentPage : page,
  );
  return {
    type: UPDATE_FIELDS,
    payload: { pages: [...newPages] },
  };
}

export function activateField(fieldIndex) {
  return {
    type: ACTIVATE_FIELD,
    payload: { config: { type: "field", index: fieldIndex } },
  };
}

export function updateFieldsOrder(pages, pageIdx, fromIndex, toIndex) {
  const currentPageFields = pages[pageIdx].fields;
  pages[pageIdx].fields = [...currentPageFields];
  const [movedField] = pages[pageIdx].fields.splice(fromIndex, 1);
  pages[pageIdx].fields.splice(toIndex, 0, movedField);
  return {
    type: UPDATE_FIELDS,
    payload: { pages: [...pages] },
  };
}

// Group field actions
export function addNewFieldInGroup(pages, pageIdx, groupIdx, fieldIdx) {
  const newField = {
    id: uuidv4(),
    type: "chooser",
    avoidPersistence: true,
  };
  let page = pages[pageIdx];
  let group = page.fields[groupIdx];

  if (!group.fields) {
    group.fields = [];
  }

  group.fields.splice(fieldIdx, 0, newField);
  group.fields = [...group.fields];
  page.fields = [...page.fields];

  return {
    type: ADD_NEW_FIELD,
    payload: { pages: [...pages] },
  };
}

export function removeFieldFromGroup(pages, pageIdx, groupIdx, fieldIdx) {
  let page = pages[pageIdx];
  let group = page.fields[groupIdx];
  let field = group.fields[fieldIdx];

  group.fields = group.fields.filter((f, idx) => idx !== fieldIdx);
  page.fields = [...page.fields];

  const message = field.avoidPersistence ? UPDATE_TMP_FIELDS : UPDATE_FIELDS;
  return {
    type: message,
    payload: { pages: [...pages] },
  };
}

export function exchangeFieldInGroup(
  pages,
  pageIdx,
  groupIdx,
  fieldIdx,
  newField,
) {
  let page = { ...pages[pageIdx] };
  let group = { ...page.fields[groupIdx] };

  group.fields = group.fields.map((f, idx) =>
    idx === fieldIdx ? newField : f,
  );

  page.fields = page.fields.map((f, idx) => (idx === groupIdx ? group : f));

  const newPages = pages.map((p, currentIdx) =>
    pageIdx === currentIdx ? page : p,
  );

  return {
    type: UPDATE_FIELDS,
    payload: { pages: [...newPages] },
  };
}

export function updateGroupFieldsOrder(
  pages,
  pageIdx,
  groupIdx,
  fromIndex,
  toIndex,
) {
  let page = pages[pageIdx];
  let group = page.fields[groupIdx];

  group.fields = [...group.fields];
  const [movedField] = group.fields.splice(fromIndex, 1);
  group.fields.splice(toIndex, 0, movedField);
  page.fields = [...page.fields];

  return {
    type: UPDATE_FIELDS,
    payload: { pages: [...pages] },
  };
}

export function activateGroupField(groupIndex, fieldIndex) {
  return {
    type: ACTIVATE_FIELD,
    payload: { config: { type: "group-field", groupIndex, fieldIndex } },
  };
}
