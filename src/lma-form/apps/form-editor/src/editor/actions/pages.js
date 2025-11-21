import { ADD_PAGE, ACTIVATE_PAGE, REMOVE_PAGE } from "../../state/messages";

export const createNewPage = (pages) => {
  const newPage = {
    name: `Nova pàgina ${pages.length + 1}`,
    fields: [],
    type: "common",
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
