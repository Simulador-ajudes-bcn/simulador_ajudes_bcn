# form-editor Package Exports

This document describes all available exports from the `form-editor` package.

## Main Exports

```javascript
import { FormEditor, registerCustomField } from "form-editor";
```

- **FormEditor**: Self-contained form editor component with state management
- **registerCustomField**: Helper to register custom field types (re-exported from form-base)

## Editor Components

```javascript
import { 
  FormEditor,
  ConfigPanel,
  FieldsPanel,
  PagesList 
} from "form-editor";
```

### Sub-components

**Actions**:
```javascript
import {
  // From actions/fields.js
  addNewField,
  removeField,
  exchangeField,
  moveField,
  selectField,
  deselectField,
  addNewFieldToGroup,
  removeFieldFromGroup,
  exchangeFieldFromGroup,
  moveFieldFromGroup,
  
  // From actions/pages.js
  addPage,
  removePage,
  renamePage,
  selectPage,
  
  // From actions/state.js
  createNewState
} from "form-editor";
```

**Components**:
```javascript
import { DropArea } from "form-editor";
```

**Config**:
```javascript
import { AppConfig, PageConfig } from "form-editor";
```

**Fields**:
```javascript
import { FieldContainer, FieldTypeChooser } from "form-editor";
```

**Hooks**:
```javascript
import {
  // From hooks/fields.js
  useFormFields,
  
  // From hooks/form.js
  useForm,
  
  // From hooks/navigation.js
  useNavigation,
  
  // From hooks/pages.js
  usePages
} from "form-editor";
```

## State Management

```javascript
import {
  // Context and hooks
  GlobalStateProvider,
  useGlobalState,
  
  // Action types/messages
  SET_INITIAL_STATE,
  ADD_FIELD,
  REMOVE_FIELD,
  EXCHANGE_FIELD,
  MOVE_FIELD,
  SELECT_FIELD,
  DESELECT_FIELD,
  // ... other message types
  
  // Reducers
  formReducer,
  navigationReducer,
  persistenceReducer,
  
  // Middleware
  StoreFormMiddleware
} from "form-editor";
```

## Shared Utilities

```javascript
import { Server } from "form-editor";
```

## Styles

```javascript
import "form-editor/styles";
```

## Usage Examples

### Basic Usage (Most Common)

```javascript
import { FormEditor } from "form-editor";
import "form-editor/styles";

function App() {
  return <FormEditor />;
}
```

### With Initial Config

```javascript
import { FormEditor } from "form-editor";
import "form-editor/styles";

function App() {
  const config = { pages: [/* ... */] };
  return <FormEditor initialConfig={config} />;
}
```

### With Custom Fields

```javascript
import { FormEditor, registerCustomField } from "form-editor";
import "form-editor/styles";

registerCustomField({
  type: "my-field",
  label: "My Field",
  icon: "custom",
  iconSvg: "<svg>...</svg>",
  component: MyFieldComponent,
  config: MyFieldConfig,
});

function App() {
  return <FormEditor />;
}
```

### Advanced: Using Internal Components

```javascript
import {
  FieldsPanel,
  PagesList,
  ConfigPanel,
  useFormFields,
  usePages
} from "form-editor";
import "form-editor/styles";

function CustomEditor() {
  const { currentPageFields } = useFormFields();
  const { pages } = usePages();
  
  return (
    <div>
      <PagesList />
      <FieldsPanel />
      <ConfigPanel />
    </div>
  );
}
```

### Advanced: Custom State Management

```javascript
import {
  GlobalStateProvider,
  useGlobalState,
  FieldsPanel,
  createNewState
} from "form-editor";
import "form-editor/styles";

function App() {
  return (
    <GlobalStateProvider>
      <CustomEditorWrapper />
    </GlobalStateProvider>
  );
}

function CustomEditorWrapper() {
  const { state, dispatch } = useGlobalState();
  
  useEffect(() => {
    dispatch(createNewState(myCustomConfig));
  }, []);
  
  return <FieldsPanel />;
}
```

## Package.json Configuration

```json
{
  "name": "form-editor",
  "main": "./src/index.js",
  "exports": {
    ".": "./src/index.js",
    "./styles": "./src/styles/editor.css"
  }
}
```

## Directory Structure

```
packages/form-editor/src/
├── index.js                    (main exports)
├── editor/
│   ├── index.js               (editor barrel exports)
│   ├── FormEditor.jsx         (main component)
│   ├── ConfigPanel.jsx
│   ├── FieldsPanel.jsx
│   ├── PagesList.jsx
│   ├── actions/
│   │   ├── index.js
│   │   ├── fields.js
│   │   ├── pages.js
│   │   └── state.js
│   ├── components/
│   │   ├── index.js
│   │   └── DropArea.jsx
│   ├── config/
│   │   ├── index.js
│   │   ├── AppConfig.jsx
│   │   └── PageConfig.jsx
│   ├── fields/
│   │   ├── index.js
│   │   ├── FieldContainer.jsx
│   │   └── type_chooser.jsx
│   └── hooks/
│       ├── index.js
│       ├── fields.js
│       ├── form.js
│       ├── navigation.js
│       └── pages.js
├── state/
│   ├── index.js
│   ├── context.jsx
│   ├── messages.js
│   ├── middleware/
│   │   ├── index.js
│   │   └── StoreForm.js
│   └── reducers/
│       ├── index.js
│       ├── form.js
│       ├── navigation.js
│       └── persistence.js
├── shared/
│   ├── index.js
│   └── server.js
└── styles/
    └── editor.css
```
