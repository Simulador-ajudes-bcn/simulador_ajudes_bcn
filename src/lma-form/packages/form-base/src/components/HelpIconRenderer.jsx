import { RenderedText } from "./RenderedText";

/**
 * Default Help Icon Renderer
 * Renders a simple "?" icon with help text that appears on field focus
 */
export function DefaultHelpIconRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <>
      <span className="field-help-icon">?</span>
      <div className="field-help">
        {helpConfig.props?.title && (
          <div className="help-title">
            <RenderedText
              text={helpConfig.props.title}
              mode={helpConfig.props.titleMode}
            />
          </div>
        )}
        {helpConfig.props?.body && (
          <div className="help-body">
            <RenderedText
              text={helpConfig.props.body}
              mode={helpConfig.props.bodyMode}
            />
          </div>
        )}
      </div>
    </>
  );
}

/**
 * Mutable help icon renderer registry
 * Stores the current help icon renderer (default or custom)
 */
let _helpIconRenderer = DefaultHelpIconRenderer;

/**
 * Register a custom help icon renderer
 * @param {React.Component} renderer - Custom help icon renderer component
 * @example
 * registerHelpIconRenderer(({ helpConfig }) => (
 *   <div className="custom-help">
 *     <button>Help</button>
 *     <div>{helpConfig.props?.body}</div>
 *   </div>
 * ))
 */
export const registerHelpIconRenderer = (renderer) => {
  if (typeof renderer !== "function") {
    throw new Error("Help icon renderer must be a React component function");
  }
  _helpIconRenderer = renderer;
};

/**
 * Get the current help icon renderer
 * @returns {React.Component} Current help icon renderer
 */
export const getHelpIconRenderer = () => {
  return _helpIconRenderer;
};

/**
 * Reset to default help icon renderer
 */
export const resetHelpIconRenderer = () => {
  _helpIconRenderer = DefaultHelpIconRenderer;
};

/**
 * Help Icon Renderer Component
 * Uses the registered renderer to display help icons
 */
export function HelpIconRenderer({ helpConfig, onEditor = false }) {
  // Don't render help icons in editor mode
  if (onEditor || !helpConfig) return null;

  const Renderer = getHelpIconRenderer();
  return <Renderer helpConfig={helpConfig} />;
}
