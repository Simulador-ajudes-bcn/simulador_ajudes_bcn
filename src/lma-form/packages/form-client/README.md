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
  - Receives form data object as parameter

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
- ✅ Lightweight and fast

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
