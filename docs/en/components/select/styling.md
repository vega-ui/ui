# Select Styling

## Overview

This file documents the CSS-variable styling contract for `Select` and its child parts.

## Public CSS Variables

These variables are directly consumed by the current implementation and are the most realistic override points for product-level styling.

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--select-size` | root, combobox, listbox | Shared height and radius base for the component |
| `--select-br-ratio` | root, combobox, listbox | Shared border-radius ratio |
| `--select-combobox-br-ratio` | `SelectCombobox` | Trigger-specific radius ratio override |
| `--select-combobox-gap` | `SelectCombobox` | Gap between the value and the icon, by default from the size |
| `--select-font-size`, `--select-line-height` | root, combobox | Trigger type; `size` sets them on the root |
| `--select-icon-size` | root, `SelectIcon` | Icon size without its own `size`; `size` sets it on the root |
| `--option-size`, `--option-font-size`, `--option-line-height` | root, `SelectOption` | Option height and text size; `size` sets them on the root |
| `--select-combobox-background-color`, `--select-combobox-background-color-hover` | root, combobox | Trigger fill and its hover; `variant` sets them on the root |
| `--select-listbox-position-area` | root, listbox | Where the list opens; `variant` sets it on the root |
| `--select-listbox-br-ratio` | `SelectListbox` | Panel-specific radius ratio override |
| `--select-value-color` | `SelectValue` | Selected value text color |
| `--select-placeholder-color` | `SelectValue` | Placeholder text color |
| `--select-icon-color` | `SelectIcon` | Trigger icon color |
| `--select-outline-color` | `SelectCombobox` | Trigger outline color, `--color-error` while the select is invalid |

## Part-Level Variables

`Select` styling is split across:

- root sizing variables in `Select`
- trigger variables in `SelectCombobox`
- value and placeholder color variables in `SelectValue`
- icon color variables in `SelectIcon`
- panel surface variables in `SelectListbox`

### Root

Defined in `packages/ui/src/Select/style.module.css`:

- `--select-size`
- `--select-br-ratio`

`size` and `variant` set `data-size` and `data-variant` on the root, and the parts inherit them through custom properties. `size` has no default: without it the root has no `data-size`, takes `--select-*` and `--option-*` from an enclosing field, such as `PhoneField`, and falls back to the `md` values outside one. An explicit `size` always wins over the field.

Default behavior:

- `sm` maps `--select-size` and `--option-size` to `var(--control-sm-size)`, the type to the `--control-sm-*` tokens and `--select-icon-size` to 14px
- `md` maps `--select-size` and `--option-size` to `var(--control-md-size)`, the type to the `--control-md-*` tokens and `--select-icon-size` to 16px
- `lg` maps `--select-size` and `--option-size` to `var(--control-lg-size)`, the type to the `--control-lg-*` tokens and `--select-icon-size` to 18px
- `field` sets the trigger fill to `--fills-tertiary`, `--fills-tertiary-strong` on hover
- `inline` leaves the trigger transparent and opens the list centered under it

### Combobox

`SelectCombobox` uses:

- `--select-combobox-br-ratio`
- `--select-combobox-gap`
- `--select-icon-color`
- `--select-placeholder-color`
- `--select-value-color`

State behavior in source:

- the fill and its hover come from `--select-combobox-background-color` and `--select-combobox-background-color-hover`
- focus and open states use `--color-primary-500`
- disabled keeps the icon, placeholder and value colors, dims the combobox with `opacity: var(--disabled-opacity)` and turns off the hover fill

### Value

`SelectValue` resolves:

- `--select-value-color`, falling back to `var(--text-color)`
- `--select-placeholder-color`, falling back to `var(--label-tertiary)`

This makes value and placeholder styling safe to override without rewriting the whole child component.

### Icon

`SelectIcon` defines:

- `--select-icon-color`

The icon rotates on open state and inherits its color from this variable.

### Listbox

`SelectListbox` uses:

- `--select-listbox-br-ratio`
- shared `--select-size` and `--select-br-ratio`

It has `padding: var(--spacing-3)` and `gap: var(--spacing-2)`, so a hovered option stays apart from the selected one. Its radius is the radius of its options plus that padding, `--select-size` times the ratio plus `--spacing-3`, so its corners follow theirs.

It also depends on global surface tokens. The list is glass, `--surface-floating-base` kept at `--surface-floating-veil` over the content beneath, with the blur of `--surface-floating-backdrop`; see [floating surfaces](../../styling/themes.md#floating-surfaces):

- `--surface-floating-base`
- `--surface-shadow`
- `--surface-floating-veil`
- `--surface-floating-backdrop`

## State And Variant Interaction

`data-size` and `data-variant` mark only the root. The parts follow them through the custom properties the root sets, so overriding a property on the root or on a part restyles a size or a variant without matching the attribute.

The invalid state sets `--select-outline-color` to `--color-error` on the root while `SelectCombobox` has `aria-invalid='true'` or `SelectHiddenSelect` matches `:user-invalid`, for example a `required` select left empty after a submit attempt. The component never sets `aria-invalid` itself.

## Examples

### Root size override

`--select-size` and `--select-br-ratio` on the root resize the trigger and round both the trigger and the list.

<!-- example: select/root-size-override.tsx -->
```tsx
import type { CSSProperties } from 'react';
import {
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export default function RootSizeOverride() {
  return (
    <Select
      defaultValue='newest'
      style={{ '--select-size': '44px', '--select-br-ratio': 0.5, width: 200 } as CSSProperties}
    >
      <SelectCombobox aria-label='Sort orders by'>
        <SelectValue />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>
        <SelectOption value='newest'>Newest first</SelectOption>
        <SelectOption value='oldest'>Oldest first</SelectOption>
        <SelectOption value='total'>Highest total</SelectOption>
      </SelectListbox>
    </Select>
  );
}
```
<!-- /example -->

### Value and placeholder color override

Both colors are read with a fallback, so setting them on the root is enough. Keep the placeholder visibly different from a chosen value.

<!-- example: select/value-and-placeholder-color-override.tsx -->
```tsx
import type { CSSProperties } from 'react';
import {
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export default function ValueAndPlaceholderColorOverride() {
  return (
    <Select
      style={{
        '--select-value-color': 'var(--color-primary-700)',
        '--select-placeholder-color': 'var(--label-secondary)',
        width: 200,
      } as CSSProperties}
    >
      <SelectCombobox aria-label='Status'>
        <SelectValue placeholder='Any status' />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>
        <SelectOption value='open'>Open</SelectOption>
        <SelectOption value='in-progress'>In progress</SelectOption>
        <SelectOption value='done'>Done</SelectOption>
      </SelectListbox>
    </Select>
  );
}
```
<!-- /example -->

### Icon and listbox override

Set `--select-icon-color` and `--select-listbox-br-ratio` on the root to style every part, or on `SelectIcon` and `SelectListbox` themselves to override only them.

<!-- example: select/icon-and-listbox-override.tsx -->
```tsx
import type { CSSProperties } from 'react';
import {
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export default function IconAndListboxOverride() {
  return (
    <Select defaultValue='week' style={{ width: 200 }}>
      <SelectCombobox aria-label='Date range'>
        <SelectValue />
        <SelectIcon style={{ '--select-icon-color': 'var(--color-primary-600)' } as CSSProperties}><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox style={{ '--select-listbox-br-ratio': 0.5 } as CSSProperties}>
        <SelectOption value='today'>Today</SelectOption>
        <SelectOption value='week'>Last 7 days</SelectOption>
        <SelectOption value='month'>Last 30 days</SelectOption>
        <SelectOption value='quarter'>This quarter</SelectOption>
      </SelectListbox>
    </Select>
  );
}
```
<!-- /example -->

## Do Not Override

- relying on internal ratios as a stable public API without documenting them in the design system
- overriding styles in a way that breaks focus visibility
- making placeholder and selected text visually indistinguishable
- changing height and radius independently without checking trigger/listbox consistency
