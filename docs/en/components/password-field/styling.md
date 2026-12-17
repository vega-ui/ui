# PasswordField Styling

## Overview

`PasswordField` reuses the `TextField` styling contract. Its unique visual layer is the toggle button, which maps to the shared input height and hover tokens.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--button-size` | toggle button | the field height, set by the `TextField` root; keeps the toggle square |
| `--text-color` | toggle button | color of the icons inside |
| `--fills-quaternary-strong` | toggle button | hover surface |
| `--fills-quaternary-stronger` | toggle button | active surface |
| `--button-color` | `PasswordFieldToggle` | Button icon color. |
| `--button-color-hover` | `PasswordFieldToggle` | Button icon color on hover. |
| `--button-color-active` | `PasswordFieldToggle` | Button icon color while pressed. |
| `--button-background-color` | `PasswordFieldToggle` | Button background. |
| `--button-background-color-hover` | `PasswordFieldToggle` | Button background on hover. |
| `--button-background-color-active` | `PasswordFieldToggle` | Button background while pressed. |

## Part-Level Variables

### Root

The root inherits the same wrapper contract as `TextField`.

### Toggle Button

`PasswordFieldToggle` takes the height, font size, line height and padding of the field from the inherited `--button-size`, `--button-font-size`, `--button-line-height` and `--button-padding-inline` that the `TextField` root sets, or of its own `size`, and uses transparent background until hover or active state.

## State And Variant Interaction

- size flows from the `TextField` root
- disabled behavior is inherited through input and context
- shown/hidden state affects icon rendering, not the wrapper surface

## Examples

### Custom visibility icons

<!-- example: password-field/custom-visibility-icons.tsx -->
```tsx
import {
  Label,
  PasswordField,
  PasswordFieldHiddenIcon,
  PasswordFieldInput,
  PasswordFieldShownIcon,
  PasswordFieldToggle,
} from '@vega-ui/react';
import { LockIcon, LockOpenIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function CustomVisibilityIcons() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%' }}>
      <Label htmlFor={id}>Vault passphrase</Label>
      <PasswordField>
        <PasswordFieldInput id={id} autoComplete='current-password' />
        <PasswordFieldToggle square aria-label='Show passphrase'>
          <PasswordFieldShownIcon><LockIcon /></PasswordFieldShownIcon>
          <PasswordFieldHiddenIcon><LockOpenIcon /></PasswordFieldHiddenIcon>
        </PasswordFieldToggle>
      </PasswordField>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- making the toggle look like a separate unrelated action
- breaking the shared `--input-size` sizing between field and toggle
