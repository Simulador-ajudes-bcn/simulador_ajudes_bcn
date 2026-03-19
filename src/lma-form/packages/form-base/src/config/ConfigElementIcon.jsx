import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import "tippy.js/themes/light.css";
import { Icon } from "../components/Icon";
import { RenderedText } from "../components/RenderedText";

/**
 * ConfigElementIcon - Displays an icon for a config element with appropriate behavior
 * @param {string} type - The type of config element (e.g., 'help', 'required')
 * @param {Object} props - The props for the config element
 * @param {string} iconName - The icon name to display
 */
export function ConfigElementIcon({ type, props, iconName }) {
  if (type === "help") {
    const { title, titleMode, body, bodyMode } = props || {};
    const hasContent = title || body;

    if (!hasContent) {
      return <Icon name={iconName} />;
    }

    return (
      <Tippy
        content={
          <div>
            {title && (
              <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
                <RenderedText text={title} mode={titleMode} />
              </div>
            )}
            {body && (
              <div>
                <RenderedText text={body} mode={bodyMode} />
              </div>
            )}
          </div>
        }
        placement="top"
        arrow={true}
        theme="light"
      >
        <span style={{ display: "inline-flex", cursor: "help" }}>
          <Icon name={iconName} />
        </span>
      </Tippy>
    );
  }

  // For other types (like 'required'), just display the icon
  return <Icon name={iconName} />;
}
