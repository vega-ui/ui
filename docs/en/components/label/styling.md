# Label Styling

## Overview

`Label` has a minimal local styling contract. Its `size` is reflected as `data-size`, and its CSS takes the values of a theme text style: `label` for `sm`, `label-lg` for `md` and `lg`. It also adds `display: inline-block`.

## Public CSS Variables

There are no dedicated public `--label-*` component-local variables for `Label`.

The component inherits the `Text` token model, including:

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--font-family` | `Text` foundation | base label font family |
| `--text-color` | inherited text color | readable label color |
| `--text-label-*`, `--text-label-lg-*` | root, by `data-size` | values of the label styles |

## Part-Level Variables

### Root

`Label` sets `display: inline-block` and its font size, line height, weight and letter spacing from the `--text-label-*` or `--text-label-lg-*` tokens, in a zero-specificity rule that any class overrides.

## State And Variant Interaction

- `size` maps to `data-size`
- no dedicated disabled or error styling is defined on the label root
- disabled presentation usually comes from surrounding layout or the associated control

## Examples

### Sizes

`size` maps to the label text styles: `sm`, `md` and `lg` pair with the field sizes of the same name.

<!-- example: label/label-sizes.tsx -->
```tsx
import { Label, TextField, TextFieldInput } from '@vega-ui/react';
import { useId } from 'react';

const SIZES = ['sm', 'md', 'lg'] as const;

export default function LabelSizes() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor={`${id}-${size}`} size={size}>Project name ({size})</Label>
          <TextField size={size}>
            <TextFieldInput id={`${id}-${size}`} />
          </TextField>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- removing the native label element semantics
- styling labels so lightly that they become indistinguishable from helper text
