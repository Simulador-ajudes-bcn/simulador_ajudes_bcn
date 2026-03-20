import { useState } from "react";
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  useHover,
  useFocus,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  arrow as floatingArrow,
} from "@floating-ui/react";
import { Icon } from "../components/Icon";
import { RenderedText } from "../components/RenderedText";

/**
 * Tooltip component using Floating UI
 */
function Tooltip({ content, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const arrowRef = useState(null)[0];

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: "top",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({
        fallbackAxisSideDirection: "start",
      }),
      shift({ padding: 5 }),
      arrowRef && floatingArrow({ element: arrowRef }),
    ].filter(Boolean),
  });

  const hover = useHover(context, { move: false });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "tooltip" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);

  return (
    <>
      <span
        ref={refs.setReference}
        {...getReferenceProps()}
        style={{ display: "inline-flex", cursor: "help" }}
      >
        {children}
      </span>
      {isOpen && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={{
              ...floatingStyles,
              backgroundColor: "white",
              color: "#333",
              padding: "8px 12px",
              borderRadius: "4px",
              fontSize: "14px",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
              border: "1px solid #ddd",
              maxWidth: "300px",
              zIndex: 9999,
            }}
            {...getFloatingProps()}
          >
            {content}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}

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
      <Tooltip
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
      >
        <Icon name={iconName} />
      </Tooltip>
    );
  }

  // For other types (like 'required'), just display the icon
  return <Icon name={iconName} />;
}
