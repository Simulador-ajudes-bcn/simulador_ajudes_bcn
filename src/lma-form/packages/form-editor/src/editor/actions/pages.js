import {
  ADD_PAGE,
  ACTIVATE_PAGE,
  REMOVE_PAGE,
  UPDATE_CURRENT_PAGE,
} from "../../state/messages";

export const createNewPage = (pages) => {
  const newPage = {
    name: `Nova pàgina ${pages.length + 1}`,
    fields: [],
    type: "standard",
  };

  return {
    type: ADD_PAGE,
    payload: { pages: [...pages, newPage] },
  };
};

export const removePage = (pages, index) => {
  return {
    type: REMOVE_PAGE,
    payload: { pages: pages.filter((p, i) => i !== index) },
  };
};

export const activatePage = (index) => {
  return {
    type: ACTIVATE_PAGE,
    payload: { page: index, config: { type: "page", index } },
  };
};

export const updatePageName = (pages, index, newName) => {
  const updatedPages = pages.map((page, i) =>
    i === index ? { ...page, name: newName } : page,
  );
  return {
    type: UPDATE_CURRENT_PAGE,
    payload: { pages: updatedPages },
  };
};

export const updatePage = (pages, index, updates) => {
  const updatedPages = pages.map((page, i) =>
    i === index ? { ...page, ...updates } : page,
  );
  return {
    type: UPDATE_CURRENT_PAGE,
    payload: { pages: updatedPages },
  };
};
