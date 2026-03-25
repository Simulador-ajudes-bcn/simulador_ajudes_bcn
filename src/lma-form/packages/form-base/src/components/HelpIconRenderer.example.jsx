/**
 * Example: How to customize the Help Icon Renderer
 *
 * This file demonstrates how clients can customize the way help icons
 * are rendered throughout the form, similar to how fields have custom renderers.
 */

import { registerHelpIconRenderer, RenderedText } from "form-base";

/**
 * Example 1: Custom Help Icon with Popup
 * Renders a question mark icon that shows help text in a popup on click
 */
function PopupHelpIconRenderer({ helpConfig }) {
  const [isOpen, setIsOpen] = React.useState(false);

  if (!helpConfig) return null;

  return (
    <div className="custom-help-popup">
      <button
        type="button"
        className="help-popup-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Show help"
      >
        ?
      </button>
      {isOpen && (
        <div className="help-popup-content">
          <button
            className="help-popup-close"
            onClick={() => setIsOpen(false)}
          >
            ×
          </button>
          {helpConfig.props?.title && (
            <h4>
              <RenderedText
                text={helpConfig.props.title}
                mode={helpConfig.props.titleMode}
              />
            </h4>
          )}
          {helpConfig.props?.body && (
            <p>
              <RenderedText
                text={helpConfig.props.body}
                mode={helpConfig.props.bodyMode}
              />
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Example 2: Inline Help Icon
 * Renders help text directly below the label, always visible
 */
function InlineHelpIconRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <div className="inline-help">
      {helpConfig.props?.body && (
        <p className="help-text">
          <RenderedText
            text={helpConfig.props.body}
            mode={helpConfig.props.bodyMode}
          />
        </p>
      )}
    </div>
  );
}

/**
 * Example 3: Tooltip Help Icon
 * Renders a small icon that shows help text on hover
 */
function TooltipHelpIconRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <div className="help-tooltip-container">
      <span className="help-tooltip-icon" title={helpConfig.props?.body}>
        ℹ️
      </span>
      <div className="help-tooltip">
        {helpConfig.props?.body && (
          <RenderedText
            text={helpConfig.props.body}
            mode={helpConfig.props.bodyMode}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Example 4: Material Design Help Icon
 * Uses Material Icons for a modern look
 */
function MaterialHelpIconRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <div className="material-help">
      <span className="material-icons help-icon-md">help_outline</span>
      <div className="material-help-content">
        {helpConfig.props?.title && (
          <div className="help-title-md">
            <RenderedText
              text={helpConfig.props.title}
              mode={helpConfig.props.titleMode}
            />
          </div>
        )}
        {helpConfig.props?.body && (
          <div className="help-body-md">
            <RenderedText
              text={helpConfig.props.body}
              mode={helpConfig.props.bodyMode}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// Register your custom renderer in your app initialization
// This should be done once, typically in your main app file

// Using the popup renderer:
registerHelpIconRenderer(PopupHelpIconRenderer);

// Or using the inline renderer:
// registerHelpIconRenderer(InlineHelpIconRenderer);

// Or using the tooltip renderer:
// registerHelpIconRenderer(TooltipHelpIconRenderer);

// Or using the Material Design renderer:
// registerHelpIconRenderer(MaterialHelpIconRenderer);
