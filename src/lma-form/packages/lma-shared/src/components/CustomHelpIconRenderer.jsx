import { RenderedText, HtmlRenderedText, I18N } from "form-base";

/**
 * Custom Help Icon Renderer shared across all form applications
 * Uses details/summary instead of icon with focus-based display
 */
export function CustomHelpIconRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <details className="help-details">
      <summary className="help-summary">més informació</summary>
      <div className="help-content">
        {helpConfig.props?.title && (
          <div className="help-title">
            {helpConfig.props.titleMode === I18N && helpConfig.props.title?.startsWith("md_") ? (
              <HtmlRenderedText
                text={helpConfig.props.title}
                mode={helpConfig.props.titleMode}
              />
            ) : (
              <RenderedText
                text={helpConfig.props.title}
                mode={helpConfig.props.titleMode}
              />
            )}
          </div>
        )}
        {helpConfig.props?.body && (
          <div className="help-body">
            {helpConfig.props.bodyMode === I18N && helpConfig.props.body?.startsWith("md_") ? (
              <HtmlRenderedText
                text={helpConfig.props.body}
                mode={helpConfig.props.bodyMode}
              />
            ) : (
              <RenderedText
                text={helpConfig.props.body}
                mode={helpConfig.props.bodyMode}
              />
            )}
          </div>
        )}
      </div>
    </details>
  );
}
