# TextField Styling

## Overview

`TextField` styling is split between the wrapper and the input. The root controls container height and surface state, while `TextFieldInput` controls padding, typography, and placeholder styling.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--input-size` | wrapper and children | shared field height |
| `--input-padding-inline` | `TextFieldInput` | inline padding of the text |
| `--input-font-size` | `TextFieldInput` | font size |
| `--input-line-height` | `TextFieldInput` | line height |
| `--button-size`, `--button-padding-inline`, `--button-font-size`, `--button-line-height` | the buttons inside | the size properties of [Button](../button/styling.md), from the `--input-*` values; a button with its own `size` sets its own |
| `--input-icon-size` | icons sized by the field, such as `ComboboxIcon` | icon size |
| `--input-br-ratio` | wrapper | border-radius ratio |
| `--fills-tertiary` | wrapper | default field surface |
| `--fills-tertiary-strong` | wrapper | hover surface |
| `--color-primary-500` | wrapper | focus outline |
| `--color-error` | wrapper | error outline |
| `--disabled-opacity` | wrapper | opacity of a disabled field; the wrapper sets it to `1` inside, so a disabled part such as a toggle button is not dimmed twice |

## Part-Level Variables

### Root

The wrapper has `data-size` and defines `--input-size`, `--input-padding-inline`, `--input-font-size`, `--input-line-height` and `--input-icon-size` by size, and the `--button-*` size properties from them; the parts inside inherit them. It applies surface, focus, error, and disabled states.

### Input

`TextFieldInput` inherits the wrapper radius, takes its padding, font size and line height from the inherited variables (`md` values outside a `TextField`), and uses text tokens for text and placeholder color.

## State And Variant Interaction

- size sets `--input-size` and the input typography variables
- wrapper hover is driven by `:has(input:hover)`
- focus is driven by `:has(input:focus-visible)`
- error is driven by `:has(input:is([aria-invalid='true'], :user-invalid, [data-user-edited]:invalid))`
- disabled state is driven by `:has(input:disabled)`

## Examples

### Field sizes

Each `size` sets `--input-size` and the input typography variables. Match the size of an adjacent `Button` so the row lines up.

<!-- example: text-field/field-sizes.tsx -->
```tsx
import { Button, TextField, TextFieldInput } from '@vega-ui/react';

const SIZES = ['sm', 'md', 'lg'] as const;

export default function FieldSizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <TextField size={size} style={{ flex: 1 }}>
            <TextFieldInput aria-label={`Coupon code, size ${size}`} placeholder={`Coupon code (${size})`} />
          </TextField>
          <Button size={size} variant='secondary' appearance='ghost'>Apply</Button>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- breaking the wrapper/input height relationship
- setting `--disabled-opacity` to `1` on a disabled field so it looks interactive
- adding prefix or suffix elements without checking focus and spacing
