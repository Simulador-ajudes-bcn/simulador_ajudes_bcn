# Page Validation Guide

This document explains how to use the page validation system in the form client.

## Overview

The form client now supports automatic validation of pages before navigation and submission. The validation system:

- **Validates required fields** automatically using the "Required" config element
- **Respects field conditionals** - only validates fields that are currently visible
- **Prevents navigation** if validation fails
- **Shows error messages** to the user
- **Supports custom validation** logic for specific page types

## How It Works

### State Management with `_current`

When editing a page, all field values are stored in `state.pages._current`. The state structure looks like:

```javascript
{
  pages: {
    _current: {
      fieldName: value,
      _errors: [{ name: "fieldName", message: "error message" }]
    },
    0: { fieldName: value },  // Page 0 committed data
    1: { fieldName: value }   // Page 1 committed data
  }
}
```

When navigating to another page or submitting, the following happens:

1. **Validation**: The current page is validated using `validatePage(page, currentState)`
2. **Error Storage**: If validation fails, errors are stored in `state.pages._current._errors`
3. **Error Display**: Fields with errors get the `validation_error` CSS class and show error messages
4. **Transfer**: If validation passes, `_current` (excluding `_errors`) is transferred to the page index (e.g., `state.pages[0]`)
5. **Navigation**: The page index changes and the new page's data is loaded into `_current`

### Default Validation

By default, all pages use `validateRequiredFields()` which:

1. Iterates through all fields on the page
2. Checks if each field has a "Required" config element
3. Evaluates field conditions to determine visibility
4. Only validates fields that are currently visible
5. Returns validation errors as objects: `{ name: "fieldName", message: "Custom message" }`

### Error Display

When validation fails:

1. **Errors are stored** in `state.pages._current._errors` as an array of `{ name, message }` objects
2. **Fields get marked** with the `validation-error` CSS class automatically
3. **Error messages display** below each field with errors
4. **Visual indicators** include:
   - Red left border on the field container
   - Red border on the input element
   - Error message in red text below the field
5. **Errors clear** automatically when validation succeeds on next navigation attempt

## Using Required Fields

### In the Editor

When configuring a field in the form editor:

1. Select the field
2. Click "Afegir configuració" (Add configuration)
3. Select "Obligatori" (Required)
4. Optionally, add a custom validation message

### Field Configuration Structure

```javascript
{
  "name": "email",
  "type": "input-text",
  "config": [
    {
      "type": "required",
      "props": {
        "message": "L'email és obligatori",
        "messageMode": "raw"
      }
    }
  ]
}
```

## Custom Validation

### Creating a Custom Page Validator

To add custom validation logic to a page renderer, define a static `validate` function:

```javascript
import { validateRequiredFields } from "form-client";

export function MyCustomPage({ page, pageIndex }) {
  // ... page rendering logic
}

// Option 1: Use default required field validation
MyCustomPage.validate = (currentState, page) => {
  return validateRequiredFields(page, currentState);
};

// Option 2: Add custom validation logic
MyCustomPage.validate = (currentState, page) => {
  const errors = [];

  // Custom validation rules
  if (currentState.email && !currentState.email.includes("@")) {
    errors.push("L'email ha de ser vàlid");
  }

  if (currentState.age && currentState.age < 18) {
    errors.push("Has de tenir almenys 18 anys");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Option 3: Combine default and custom validation
MyCustomPage.validate = (currentState, page) => {
  // First validate required fields
  const requiredValidation = validateRequiredFields(page, currentState);
  const errors = [...requiredValidation.errors];

  // Then add custom validations
  if (currentState.email && !currentState.email.includes("@")) {
    errors.push("L'email ha de ser vàlid");
  }

  if (currentState.password && currentState.password.length < 8) {
    errors.push("La contrasenya ha de tenir almenys 8 caràcters");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
```

### Validation Function Signature

```typescript
function validate(
  currentState: Object,  // Current page state from _current
  page: Object          // Page configuration object
): {
  isValid: boolean,    // Whether validation passed
  errors: string[]     // Array of error messages
}
```

## Examples

### Example 1: Standard Page with Required Fields

```javascript
// No custom validation needed - uses default validateRequiredFields()
import { StandardPageClient } from "form-client";

export function ContactPage({ page, pageIndex }) {
  return <StandardPageClient page={page} pageIndex={pageIndex} />;
}

// This page automatically validates all required fields
```

### Example 2: Page with Custom Business Logic

```javascript
import { StandardPageClient, validateRequiredFields } from "form-client";

export function RegistrationPage({ page, pageIndex }) {
  return <StandardPageClient page={page} pageIndex={pageIndex} />;
}

RegistrationPage.validate = (currentState, page) => {
  // Start with required field validation
  const requiredValidation = validateRequiredFields(page, currentState);
  const errors = [...requiredValidation.errors];

  // Add custom business rules
  if (currentState.password !== currentState.confirmPassword) {
    errors.push("Les contrasenyes no coincideixen");
  }

  if (currentState.birthdate) {
    const age = calculateAge(currentState.birthdate);
    if (age < 18) {
      errors.push("Has de ser major d'edat");
    }
  }

  if (currentState.postalCode && !isValidPostalCode(currentState.postalCode)) {
    errors.push("El codi postal no és vàlid");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
```

### Example 3: Conditional Validation

The validation system automatically respects field conditions. If a field is hidden due to conditionals, it won't be validated even if it's marked as required:

```javascript
// Field configuration
{
  "name": "company_name",
  "type": "input-text",
  "config": [
    {
      "type": "required",
      "props": {
        "message": "El nom de l'empresa és obligatori"
      }
    },
    {
      "type": "conditions",
      "props": {
        "conditions": [
          {
            "field": "is_company",
            "operator": "equals",
            "value": true
          }
        ]
      }
    }
  ]
}

// This field is only validated if is_company === true
```

## Error Handling

### Automatic Error Display

Errors are automatically displayed inline on the fields. No additional code is needed - when validation fails:

1. Fields with errors receive the `validation-error` class
2. Error messages appear below each field
3. Navigation is blocked until errors are fixed

### In the Application (Optional)

The `onPageChange` callback receives validation results if you need custom handling:

```javascript
const handlePageChange = (event) => {
  if (event.validationResult && !event.validationResult.isValid) {
    console.error("Validation errors:", event.validationResult.errors);
    // Errors are already displayed inline - no need to show alert
    // event.validationResult.errors = [{ name: "email", message: "..." }]
  }
};

<StepperFormClient
  config={config}
  onPageChange={handlePageChange}
>
  {/* ... */}
</StepperFormClient>
```

### Customizing Error Styles

Override the default error styles in your CSS:

```css
/* Field with validation error */
.form-field.validation-error {
  border-left: 3px solid #d32f2f;
  padding-left: 1rem;
}

/* Error message styling */
.field-error-message {
  color: #d32f2f;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  font-weight: 500;
}

/* Highlight input fields with errors */
.form-field.validation-error input,
.form-field.validation-error select,
.form-field.validation-error textarea {
  border-color: #d32f2f;
}
```

## API Reference

### `validatePage(page, currentState)`

Main validation function that delegates to custom validators or defaults to `validateRequiredFields()`.

**Parameters:**
- `page` (Object): Page configuration
- `currentState` (Object): Current state from `_current`

**Returns:** `{ isValid: boolean, errors: Array<{ name: string, message: string }> }`

### `validateRequiredFields(page, currentState)`

Default validation that checks all required fields respecting conditional visibility.

**Parameters:**
- `page` (Object): Page configuration
- `currentState` (Object): Current state from `_current`

**Returns:** `{ isValid: boolean, errors: Array<{ name: string, message: string }> }`

### FormStateContext Methods

#### `setCurrentErrors(errors)`

Store validation errors in `_current._errors`.

**Parameters:**
- `errors` (Array): Array of error objects `[{ name, message }]`

#### `getCurrentErrors()`

Get validation errors from `_current._errors`.

**Returns:** Array of error objects `[{ name, message }]`

#### `clearCurrentErrors()`

Clear all validation errors from `_current`.

## Migration Guide

If you have existing pages without validation:

1. **No changes needed** - They will automatically use `validateRequiredFields()`
2. **Add custom validation** - Define a static `validate` function on your page renderer
3. **Test your forms** - Ensure required fields block navigation as expected

## Best Practices

1. **Use Required config element** for simple "field must be filled" validations
2. **Add custom validation** for business logic (format checks, cross-field validation)
3. **Provide clear error messages** in the user's language
4. **Consider field conditionals** when designing validation rules
5. **Test edge cases** like empty values, whitespace, special characters
