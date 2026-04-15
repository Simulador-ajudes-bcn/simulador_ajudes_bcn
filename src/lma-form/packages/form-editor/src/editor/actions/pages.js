import slugify from "slugify";
import {
  ADD_PAGE,
  ACTIVATE_PAGE,
  REMOVE_PAGE,
  UPDATE_CURRENT_PAGE,
} from "../../state/messages";

/**
 * Generate a slug from a string
 */
const generateSlug = (text) => {
  return slugify(text, { lower: true, strict: true });
};

export const createNewPage = (pages) => {
  const verboseName = `Nova pàgina ${pages.length + 1}`;
  const newPage = {
    verbose_name: verboseName,
    name: generateSlug(verboseName),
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

export const updatePageName = (pages, index, newVerboseName) => {
  const updatedPages = pages.map((page, i) =>
    i === index
      ? {
          ...page,
          verbose_name: newVerboseName,
          name: generateSlug(newVerboseName),
        }
      : page,
  );
  return {
    type: UPDATE_CURRENT_PAGE,
    payload: { pages: updatedPages },
  };
};

export const updatePage = (pages, index, updates) => {
  // If verbose_name is being updated, also update the slug
  const finalUpdates = { ...updates };
  if (updates.verbose_name) {
    finalUpdates.name = generateSlug(updates.verbose_name);
  }

  const updatedPages = pages.map((page, i) =>
    i === index ? { ...page, ...finalUpdates } : page,
  );
  return {
    type: UPDATE_CURRENT_PAGE,
    payload: { pages: updatedPages },
  };
};
