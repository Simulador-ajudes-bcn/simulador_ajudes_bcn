# LMA Backend Form

Unified backend form application that merges the functionality of both the form editor (`lma-form-editor`) and form client (`lma-form-client`) into a single React application.

## Features

- **Dual Mode Toggle**: Switch between editor and client view modes
- **Survey Version Management**: React-based table showing all survey versions with pin/publish toggles
- **Integrated Navigation**: Single interface for editing and previewing forms
- **Real-time Updates**: Survey versions update dynamically when forms are saved

## Architecture

This application combines:

- `form-editor` package for form editing functionality
- `form-client` package for form preview functionality
- `form-base` package for shared utilities
- `lma-shared` package for custom fields

## Components

### App.jsx

Main application component that:

- Manages mode switching (editor/client)
- Handles form data fetching
- Integrates the survey versions sidebar
- Provides CSRF token management

### SurveyVersionsTable.jsx

React component that replaces the Django template-based table with:

- Dynamic pin/unpublish toggle functionality
- Version selection
- Real-time state updates

## Development

```bash
# Run in development mode
cd src/lma-form
make run-backend-form

# Or directly with pnpm
pnpm dev-backend-form
```

## Building

```bash
cd src/lma-form
make build
```

This will build the application and copy the assets to:
`../lma/lesmevesajudes/static/front/backend-form/`

## Django Integration

### View

`BackendFormView` in `src/lma/frontend/views.py` serves the unified application.

### Template

`backend-form.html` loads the React application with necessary data attributes.

### URL Routing

Accessible at:

- `/api/backend-form` - Latest survey version
- `/api/backend-form/<pk>` - Specific survey version

## Data Flow

1. Django template passes initial data via data attributes:
   - `data-formbackendurl`: API endpoint for form data
   - `data-i18nbackendurl`: API endpoint for translations
   - `data-surveys`: JSON array of survey versions
   - `data-currentversion`: Currently selected version ID

2. React app fetches form configuration and i18n data

3. User can toggle between editor and client modes

4. Survey version changes reload the form data

5. Pin/publish toggles make API calls and update local state
