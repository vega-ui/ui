# Checkbox Styling

## Overview

`Checkbox` styling is split across the root label state model and the visible indicator surface. Checked, indeterminate, disabled, and focus behavior are coordinated through root-level CSS variables.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--checkbox-size` | `Checkbox`, `CheckboxIndicator` | Visual size. Set by `size` or inherited from a `CheckboxCard`; `md` without either. |
| `--checkbox-checked-background-color` | `Checkbox` | Background and border color when checked or indeterminate. Set by `variant` or inherited from a `CheckboxCard`; `primary` without either. |
| `--checkbox-checked-border-color-hover`, `--checkbox-checked-border-color-active` | `Checkbox` | Border color on hover and while pressed when checked or indeterminate. Set like the color above. |
| `--checkbox-checked-color` | `Checkbox` | Icon color when checked or indeterminate. Set like the color above. |
| `--checkbox-border-color` | `Checkbox`, `CheckboxIndicator` | Current border color. |
| `--checkbox-background-color` | `Checkbox`, `CheckboxIndicator` | Current background color. |
| `--checkbox-color` | `CheckboxIndicator` | Icon color. |
| `--checkbox-outline` | `CheckboxIndicator` | Focus outline. |
| `--checkbox-border-color-hover` | `Checkbox` | Border color on hover. |
| `--checkbox-border-color-active` | `Checkbox` | Border color while pressed. |

## Part-Level Variables

- `Checkbox`: root state owner for checked, indeterminate, disabled, and variant styles. An `inline-flex` row with centered items and `var(--spacing-4)` gap; override `align-items` for multi-line labels.
- `CheckboxIndicator`: visible control surface; does not shrink in the row.
- `CheckboxCheckedIcon` and `CheckboxIndeterminateIcon`: icon rendering inside the indicator.

## State And Variant Interaction

- `variant` changes the checked and indeterminate color family through the `--checkbox-checked-*` variables.
- The root has `data-size` and `data-variant` only when `size` and `variant` are passed. Without them it reads the inherited `--checkbox-size` and `--checkbox-checked-*`, so a `CheckboxCard`, or your own container, can set them for the checkboxes inside.
- Disabled keeps the checked, unchecked or indeterminate look and dims the control with `opacity: var(--disabled-opacity)`.
- Focus lives on the visually hidden input but is rendered through the indicator.
- `aria-invalid='true'` on `CheckboxInput` or its `:user-invalid`, for example a `required` box left unchecked after a submit attempt, switches the border to `--color-error`. The component never sets `aria-invalid` itself.

## Examples

<!-- example: checkbox/examples.css -->
```css
.brandCheckbox {
  --checkbox-br-ratio: 0.25;
}
```
<!-- /example -->

<!-- example: checkbox/styling-examples.css -->
```css
.compactCheckbox {
  --checkbox-size: 14px;
}
```
<!-- /example -->

### Custom state icons

Neither part draws an icon of its own, so each state shows the icon you pass, from any icon set or your own SVG. The usual look is `<CheckIcon strokeWidth={4} />` and `<MinusIcon strokeWidth={4} />`; here a rocket and a diff sign take their place. To write the usual pair once, see the [recipe](./index.md#your-own-component).

<!-- example: checkbox/custom-state-icons.tsx -->
```tsx
import {
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
  CheckboxIndicator,
  CheckboxInput,
} from '@vega-ui/react';
import { CheckIcon, DiffIcon, MinusIcon, RocketIcon } from '@vega-ui/icons';

export default function CustomStateIcons() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-12)' }}>
      <Checkbox>
        <CheckboxInput defaultChecked />
        <CheckboxIndicator>
          <CheckboxCheckedIcon>
            <RocketIcon />
          </CheckboxCheckedIcon>
          <CheckboxIndeterminateIcon><MinusIcon strokeWidth={4} /></CheckboxIndeterminateIcon>
        </CheckboxIndicator>
        Deploy after merge
      </Checkbox>
      <Checkbox>
        <CheckboxInput indeterminate />
        <CheckboxIndicator>
          <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
          <CheckboxIndeterminateIcon>
            <DiffIcon />
          </CheckboxIndeterminateIcon>
        </CheckboxIndicator>
        Files with changes
      </Checkbox>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- Do not remove the focus outline without a replacement.
- Do not hide the difference between unchecked and checked or indeterminate states.
- Do not force custom colors that weaken disabled-state readability.
