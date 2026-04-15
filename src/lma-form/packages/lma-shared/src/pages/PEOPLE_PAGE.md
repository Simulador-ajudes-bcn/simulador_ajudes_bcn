# People Page - Dual Mode Page Renderer

The `PeoplePageClient` is a custom page renderer that implements a dual-mode interface for managing multiple people in a form.

## Overview

This page type is designed for collecting information about multiple people (e.g., family members). It has two modes:

1. **List Mode** - Shows a grid of person cards with summary information
2. **Form Mode** - Shows the detailed form for editing a specific person

## How It Works

### Data Source

The number of people is determined by the value of `unitat-familiar.num_persones` from a previous page in the form state.

### State Structure

People data is stored in the page state as:

```javascript
{
  _people: [
    { index: 0, data: { nom: "John", edat: 30, ... } },
    { index: 1, data: { nom: "Jane", edat: 28, ... } },
    ...
  ],
  _mode: "list" | "form",
  _currentPersonIndex: 0 | 1 | 2 | null
}
```

### List Mode

**Display:**
- Grid of person cards (responsive: 3 columns on desktop, 1 on mobile)
- Each card shows:
  - Person number (Persona 1, Persona 2, etc.)
  - Status indicator (✓ completed or "Pendent")
  - Summary of entered data (if any)
  - Edit/Add button

**Validation:**
- Always validates successfully
- User can proceed to next page even if not all people have data

**Navigation:**
- Clicking on a person card opens Form Mode for that person

### Form Mode

**Display:**
- "Back to list" button
- Person number header (Persona 1, Persona 2, etc.)
- Standard form fields from the page configuration
- "Save and return to list" button

**Validation:**
- Validates required fields like a normal form
- Navigation blocked if validation fails
- Inline error messages shown for invalid fields

**Data Handling:**
- When entering form mode, person's existing data is loaded into form fields
- When returning to list, current form data is saved to that person's record
- Form fields are cleared when returning to list

## Usage

### 1. Configure the Page

In your form configuration, create a page with `type: "people"`:

```javascript
{
  name: "persones",
  type: "people",
  fields: [
    { name: "nom", type: "input-text", label: "Nom" },
    { name: "edat", type: "input-number", label: "Edat" },
    // ... more fields
  ]
}
```

### 2. Set Number of People

On a previous page (e.g., "unitat-familiar"), include a field that captures the number of people:

```javascript
{
  name: "num_persones",
  type: "input-number",
  label: "Nombre de persones"
}
```

### 3. Register the Page Type

The PeoplePageClient is automatically available if it's registered in your page registry.

## Validation Behavior

### List Mode Validation
```javascript
// Always returns valid
{
  isValid: true,
  errors: []
}
```

### Form Mode Validation
```javascript
// Validates required fields
{
  isValid: false,
  errors: [
    { name: "nom", message: "El nom és obligatori" }
  ]
}
```

## Customization

### Person Card Summary

By default, the person cards show `nom` and `edat` fields. To customize which fields appear in the summary, edit lines 115-116 in `PeoplePageClient.jsx`:

```javascript
{personData.nom && <p><strong>Nom:</strong> {personData.nom}</p>}
{personData.edat && <p><strong>Edat:</strong> {personData.edat}</p>}
// Add more fields as needed
```

### Styling

The component uses these CSS classes (defined in `index.css`):

- `.people-page-wrapper` - Main container
- `.people-list` - Grid container for person cards
- `.person-card` - Individual person card
- `.person-card-header` - Card header with title and status
- `.person-card-body` - Card body with summary
- `.person-card-footer` - Card footer with button
- `.person-status.completed` - Green checkmark for completed
- `.person-status.pending` - Gray "Pendent" badge
- `.back-to-list-button` - Blue back button
- `.save-person-button` - Pink save button

### Validation Rules

To add custom validation beyond required fields, modify the validate function:

```javascript
PeoplePageClient.validate = (currentState, page) => {
  const mode = currentState._mode || "list";

  if (mode === "list") {
    return { isValid: true, errors: [] };
  }

  // Start with required field validation
  const result = validateRequiredFields(page, currentState);
  const errors = [...result.errors];

  // Add custom validation
  if (currentState.edat && currentState.edat < 0) {
    errors.push({ name: "edat", message: "L'edat no pot ser negativa" });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
```

## Technical Details

### State Management

The component uses React hooks:
- `useState` for local mode and person index
- `useEffect` to initialize people array
- `useFormState` from form-client for accessing global form state

### Data Flow

1. **Page Load**: Check `_people` in state, initialize if empty
2. **Click Person**: Set mode to "form", load person data into fields
3. **Edit Fields**: Changes stored in `_current` (standard form behavior)
4. **Save**: Transfer field data to person's record in `_people` array
5. **Return to List**: Clear fields, reset mode

### Internal Fields

Fields starting with `_` are internal and not included in form submission:
- `_people` - Array of person records
- `_mode` - Current mode ("list" or "form")
- `_currentPersonIndex` - Index of person being edited (0-based)
- `_errors` - Validation errors (standard form behavior)

## Examples

### Basic Usage

```javascript
// Page configuration
{
  name: "membres-familia",
  type: "people",
  label: "Membres de la família",
  fields: [
    {
      name: "nom",
      type: "input-text",
      label: "Nom complet",
      config: [
        { type: "required", props: { message: "El nom és obligatori" } }
      ]
    },
    {
      name: "edat",
      type: "input-number",
      label: "Edat",
      config: [
        { type: "required", props: { message: "L'edat és obligatòria" } }
      ]
    },
    {
      name: "relacio",
      type: "select",
      label: "Relació familiar",
      options: [
        { value: "pare", label: "Pare/Mare" },
        { value: "fill", label: "Fill/a" },
        { value: "altres", label: "Altres" }
      ]
    }
  ]
}
```

### With Conditional Fields

```javascript
{
  name: "treballa",
  type: "radio-selector",
  label: "Treballa actualment?",
  options: [
    { value: true, label: "Sí" },
    { value: false, label: "No" }
  ]
},
{
  name: "empresa",
  type: "input-text",
  label: "Nom de l'empresa",
  config: [
    {
      type: "conditions",
      props: {
        conditions: [
          { field: "treballa", operator: "equals", value: true }
        ]
      }
    },
    { type: "required", props: { message: "L'empresa és obligatòria" } }
  ]
}
```

## Troubleshooting

### Number of people is 0
- Ensure the previous page has a field named `num_persones` in a page called `unitat-familiar`
- Check the form state to verify the value is being saved

### Person data not saving
- Ensure field `name` attributes match between list summary and form fields
- Check browser console for errors
- Verify `_people` array structure in form state

### Validation not working in form mode
- Confirm fields have proper `config` with `required` elements
- Check that `_mode` is being set correctly in state
- Verify `validateRequiredFields` is imported and working

## Best Practices

1. **Always use descriptive field names** - They appear in person card summaries
2. **Keep person cards scannable** - Show 2-3 key fields max in summary
3. **Use conditional fields sparingly** - Complex forms are harder to complete per person
4. **Test with various numbers of people** - Try 1, 3, 5, 10 people
5. **Consider mobile users** - Cards stack on small screens
