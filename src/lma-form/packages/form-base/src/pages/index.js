// Page Registry
export {
  PAGE_TYPES,
  pageRegistry,
  getPageDefinition,
  getPageConfig,
  getPageRenderer,
  getPageTypes,
  registerPage,
  unregisterPage,
  isPageRegistered,
} from "./pageRegistry";

// Page Extension API
export { registerCustomPage } from "./registerCustomPage";

// Page Configs
export { StandardPageConfig } from "./config/StandardPageConfig";
