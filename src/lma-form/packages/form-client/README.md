# form-client

A lightweight React component for rendering forms created in the form-editor.

## Installation

This is a workspace package in the monorepo. It's automatically linked via pnpm workspace.

```bash
pnpm add form-client
```

## Dependencies

- `form-base` - Shared field registry and components
- `react` ^19.2.0
- `react-dom` ^19.2.0

## Usage

### Basic Usage

```javascript
import { FormClient } from "form-client";

function App() {
  const config = {
    pages: [
      {
        name: "Personal Info",
        fields: [
          { type: "title", text: "Welcome" },
          { type: "input-text", name: "name", label: "Name" },
        ],
      },
    ],
  };

  return <FormClient config={config} />;
}
```

### With Form Submission

```javascript
import { FormClient } from "form-client";

function App() {
  const handleSubmit = (formData) => {
    console.log("Form submitted:", formData);
    // Send to server
    fetch("/api/submit", {
      method: "POST",
      body: JSON.stringify(formData),
    });
  };

  return <FormClient config={config} onSubmit={handleSubmit} />;
}
```

### Fetching Config from Server

```javascript
import { useState, useEffect } from "react";
import { FormClient } from "form-client";

function App() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    fetch("/api/form-config")
      .then((res) => res.json())
      .then(setConfig);
  }, []);

  if (!config) return <div>Loading...</div>;

  return <FormClient config={config} />;
}
```

## API

### FormClient

**Props:**

- `config` (Object, required): Form configuration object
  - `pages` (Array): Array of page objects
    - `name` (String): Page name/title
    - `fields` (Array): Array of field objects
      - `type` (String): Field type from registry
      - Other field-specific properties

- `onSubmit` (Function, optional): Form submission handler
  - Receives form state object as parameter: `{ pageIndex: { fieldName: value } }`

- `initialState` (Object, optional): Initial form state
  - Structure: `{ pageIndex: { fieldName: value } }`
  - Default: `{}`

### StepperFormClient

**Props:**

- `config` (Object, required): Form configuration object
- `initialPage` (Number, optional): Initial page index to display (default: 0)
- `initialState` (Object, optional): Initial form state
- `onSubmit` (Function, optional): Form submission handler
- `children` (Function, required): Render prop function

**Render Props:**

- `FormContent`: Component to render the current page
- `pages`: Array of page configurations
- `config`: Complete form configuration
- `goToPage(index)`: Navigate to specific page
- `goToNextPage()`: Navigate to next page
- `goToPreviousPage()`: Navigate to previous page
- `currentPageIndex`: Current page index
- `currentPage`: Current page configuration
- `totalPages`: Total number of pages
- `isFirstPage`: Boolean indicating if on first page
- `isLastPage`: Boolean indicating if on last page
- `handleSubmit`: Form submit handler
- `getAllValues()`: Get complete form state

**Example Config:**

```javascript
{
  pages: [
    {
      name: "Page 1",
      fields: [
        {
          type: "title",
          text: "My Form",
        },
        {
          type: "input-text",
          name: "username",
          placeholder: "Enter username",
        },
        {
          type: "select",
          name: "country",
          options: [
            { value: "us", label: "United States" },
            { value: "uk", label: "United Kingdom" },
          ],
        },
      ],
    },
  ];
}
```

## Features

- ✅ Renders forms from configuration
- ✅ Uses form-base field registry
- ✅ Supports all registered field types
- ✅ Form submission handling
- ✅ Multi-page forms
- ✅ **State management with page-fieldname-value structure**
- ✅ Lightweight and fast

## State Management

The form-client package includes built-in state management that organizes field values by page and field name.

### State Structure

```javascript
{
  pageIndex: {
    fieldName: value,
    ...
  },
  ...
}
```

**Example:**
```javascript
{
  0: { name: "John", age: 30 },
  1: { email: "john@example.com", phone: "555-1234" }
}
```

### Using State with FormClient

```javascript
import { FormClient } from "form-client";

function App() {
  const initialState = {
    0: { name: "John Doe" },
    1: { email: "john@example.com" }
  };

  const handleSubmit = (formState) => {
    console.log("Form state:", formState);
    // formState structure: { pageIndex: { fieldName: value } }
  };

  return (
    <FormClient
      config={config}
      initialState={initialState}
      onSubmit={handleSubmit}
    />
  );
}
```

### Using State with StepperFormClient

```javascript
import { StepperFormClient } from "form-client";

function App() {
  return (
    <StepperFormClient config={config} initialPage={0}>
      {({ FormContent, getAllValues, handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          <FormContent />
          <button type="submit">Submit</button>
          <pre>{JSON.stringify(getAllValues(), null, 2)}</pre>
        </form>
      )}
    </StepperFormClient>
  );
}
```

### Creating Fields with State

Use the `useFieldState` hook to create field components that manage their state:

```javascript
import { useFieldState } from "form-client";

function MyCustomField({ field, pageIndex }) {
  const [value, setValue] = useFieldState(pageIndex, field.name);

  return (
    <input
      type="text"
      name={field.name}
      value={value || ""}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
```

### State Management Hooks

#### `useFormState()`

Access the complete form state context:

```javascript
import { useFormState } from "form-client";

function MyComponent() {
  const {
    formState,           // Complete state object
    setFieldValue,       // (pageIndex, fieldName, value) => void
    getFieldValue,       // (pageIndex, fieldName) => value
    getPageValues,       // (pageIndex) => { fieldName: value }
    getAllValues,        // () => formState
    resetFormState,      // (newState = {}) => void
  } = useFormState();
}
```

#### `useFieldState(pageIndex, fieldName)`

Simplified hook for individual fields:

```javascript
import { useFieldState } from "form-client";

function MyField({ field, pageIndex }) {
  const [value, setValue] = useFieldState(pageIndex, field.name);

  return (
    <input
      value={value || ""}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
```

### Example: Field Renderer with State

See `src/FieldInputTextWithState.jsx` for a complete example of a field renderer using state management.

## Field Types

FormClient automatically renders all field types registered in form-base:

- `title` - Heading/title
- `text` - Paragraph text
- `input-text` - Text input
- `input-number` - Number input
- `select` - Dropdown select
- `separator` - Visual separator
- `group` - Field group container

Custom field types registered via `registerCustomField` are also supported.

## Development

The form-client package is located at `packages/form-client/` in the monorepo.

**Structure:**

```
packages/form-client/
├── src/
│   ├── index.js          (exports)
│   └── FormClient.jsx    (main component)
├── package.json
└── README.md
```

## Related Packages

- `form-base` - Shared field components and registry
- `form-editor` - Form editor component for creating forms

## Example App

See `apps/lma-form-client` for a complete example application using form-client.
