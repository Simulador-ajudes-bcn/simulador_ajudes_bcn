# Help Icon Renderer API

The Help Icon Renderer API allows clients to customize how help icons are displayed throughout the form, similar to how fields have custom renderers.

## Overview

By default, help icons render as a simple "?" icon with help text that appears when the field is focused. However, you can customize this behavior to match your application's design system or UX requirements.

## API Reference

### `registerHelpIconRenderer(renderer)`

Registers a custom help icon renderer that will be used throughout the form.

**Parameters:**

- `renderer` (React.Component): A React component that receives `helpConfig` as a prop

**Example:**

```javascript
import { registerHelpIconRenderer } from "form-base";

registerHelpIconRenderer(({ helpConfig }) => (
  <div className="custom-help">
    <button type="button">Help</button>
    <div>{helpConfig.props?.body}</div>
  </div>
));
```

### `getHelpIconRenderer()`

Returns the currently registered help icon renderer.

**Returns:** React.Component

### `resetHelpIconRenderer()`

Resets the help icon renderer to the default implementation.

### `DefaultHelpIconRenderer`

The default help icon renderer component. You can use this as a reference or fallback.

### `HelpIconRenderer`

The component used internally by field renderers. You don't need to use this directly unless you're creating custom field renderers.

## Help Config Structure

The `helpConfig` prop passed to your custom renderer has the following structure:

```javascript
{
  type: "help",
  props: {
    title: "Help Title",        // The help title text
    titleMode: 1,                // I18N mode (0 = RAW, 1 = I18N)
    body: "Help body text",      // The help body text
    bodyMode: 1                  // I18N mode (0 = RAW, 1 = I18N)
  }
}
```

## Usage Examples

### Example 1: Always Visible Help Text

```javascript
import { registerHelpIconRenderer, RenderedText } from "form-base";

function AlwaysVisibleHelpRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <div className="help-always-visible">
      {helpConfig.props?.body && (
        <small>
          <RenderedText
            text={helpConfig.props.body}
            mode={helpConfig.props.bodyMode}
          />
        </small>
      )}
    </div>
  );
}

registerHelpIconRenderer(AlwaysVisibleHelpRenderer);
```

### Example 2: Modal/Popup Help

```javascript
import { registerHelpIconRenderer, RenderedText } from "form-base";
import { useState } from "react";

function ModalHelpRenderer({ helpConfig }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!helpConfig) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="help-trigger"
      >
        ?
      </button>
      {isOpen && (
        <div className="help-modal" onClick={() => setIsOpen(false)}>
          <div
            className="help-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>
              <RenderedText
                text={helpConfig.props.title}
                mode={helpConfig.props.titleMode}
              />
            </h3>
            <p>
              <RenderedText
                text={helpConfig.props.body}
                mode={helpConfig.props.bodyMode}
              />
            </p>
            <button onClick={() => setIsOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

registerHelpIconRenderer(ModalHelpRenderer);
```

### Example 3: Icon Library Integration

```javascript
import { registerHelpIconRenderer, RenderedText } from "form-base";
import { HelpCircle } from "lucide-react"; // or any icon library

function IconLibraryHelpRenderer({ helpConfig }) {
  if (!helpConfig) return null;

  return (
    <div className="help-with-icon">
      <HelpCircle size={20} className="help-icon" />
      <div className="help-content">
        <RenderedText
          text={helpConfig.props.body}
          mode={helpConfig.props.bodyMode}
        />
      </div>
    </div>
  );
}

registerHelpIconRenderer(IconLibraryHelpRenderer);
```

## When to Use This API

Use this API when you need to:

- Match help icons to your application's design system
- Implement custom help UX patterns (tooltips, popovers, modals)
- Integrate with third-party UI libraries
- Add analytics or tracking to help icon interactions
- Support different help display modes (mobile vs desktop)

## Notes

- The custom renderer is registered globally and affects all fields with help config
- Register your custom renderer early in your app initialization
- The `onEditor` prop is handled automatically by the `HelpIconRenderer` wrapper
- Help icons are only rendered when `onEditor={false}` (i.e., not in editor mode)
- Always use `RenderedText` component to render help text to support i18n

## TypeScript Support

```typescript
import { registerHelpIconRenderer } from "form-base";

interface HelpConfig {
  type: "help";
  props: {
    title?: string;
    titleMode?: number;
    body?: string;
    bodyMode?: number;
  };
}

interface HelpIconRendererProps {
  helpConfig: HelpConfig | null;
}

const CustomHelpRenderer: React.FC<HelpIconRendererProps> = ({
  helpConfig,
}) => {
  // Your implementation
};

registerHelpIconRenderer(CustomHelpRenderer);
```
