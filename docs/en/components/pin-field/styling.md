# PinField Styling

## Overview

`PinField` styling is divided between the slot grid, the visible slots, and the optional separator. `PinFieldInput` is visually hidden and does not define the surface contract.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--input-size` | root, slot | slot size baseline, set by `size` |
| `--input-font-size` | root, slot | slot font size and caret height, set by `size` |
| `--input-line-height` | root, slot | slot line height, set by `size` |
| `--pin-field-separator-size` | root, separator | separator width, set by `size` |
| `--input-br-ratio` | slot | slot radius ratio |
| `--fills-tertiary` | slot | default slot surface |
| `--fills-tertiary-strong` | slot | hover slot surface |
| `--color-primary-500` | slot active | active outline |
| `--color-error` | slot error | error outline |
| `--separator-opaque` | separator | group divider color |
| `--cursor-size` | `PinFieldSlot` | Height of the caret in the active slot, `--input-font-size` by default. |
| `--pin-field-slot-outline-color` | `PinFieldSlot` | Outline of the slots. The root sets it to `--color-error` while `PinFieldInput` has `aria-invalid='true'` or matches `:user-invalid` or `[data-user-edited]:invalid`. |

## Part-Level Variables

### Root

The root is a flex row that spaces slots with `gap: var(--spacing-3)`. It has `data-size` and sets `--input-size`, `--input-font-size`, `--input-line-height` and `--pin-field-separator-size` by size; the slots and the separator inherit them.

### Slot

Slots take their square dimensions and type scale from the inherited variables, and render a blinking caret for active placeholder state.

### Separator

The separator is a 1px line as wide as `--pin-field-separator-size`; its own `size` overrides that width.

## State And Variant Interaction

- size changes slot dimensions and type scale
- active state changes outline color
- placeholder state changes slot text color
- a disabled slot keeps its colors, is dimmed with `opacity: var(--disabled-opacity)` and has no hover fill; the error state remaps slot colors without changing layout; the error state follows `aria-invalid='true'`, `:user-invalid` or `[data-user-edited]:invalid` on `PinFieldInput`

`PinField` writes the text of `PinFieldInput` itself, and Chromium and WebKit do not count that text as an edit of the user, so the input does not match `:user-invalid` after it. In your own CSS, pair `:user-invalid` with `[data-user-edited]:invalid`:

```css
.sign-in-code:has(input:is(:user-invalid, [data-user-edited]:invalid)) label {
  color: var(--color-error);
}
```

## Examples

### Grouped OTP slots

Each slot defines its own `--input-br-ratio`, so the override goes on the slots, while the gap is plain CSS on the root.

<!-- example: pin-field/grouped-otp-slots.tsx -->
```tsx
import type { CSSProperties } from 'react';
import { PinField, PinFieldInput, PinFieldSeparator, PinFieldSlot } from '@vega-ui/react';

const roundSlot = { '--input-br-ratio': 0.5 } as CSSProperties;

export default function GroupedOtpSlots() {
  return (
    <PinField size='lg' maxLength={6} style={{ gap: 'var(--spacing-6)' }}>
      <PinFieldInput aria-label='Sign-in code' autoComplete='one-time-code' />
      <PinFieldSlot index={0} style={roundSlot} />
      <PinFieldSlot index={1} style={roundSlot} />
      <PinFieldSlot index={2} style={roundSlot} />
      <PinFieldSeparator />
      <PinFieldSlot index={3} style={roundSlot} />
      <PinFieldSlot index={4} style={roundSlot} />
      <PinFieldSlot index={5} style={roundSlot} />
    </PinField>
  );
}
```
<!-- /example -->

## Do Not Override

- breaking the square relationship between slot width and height
- styling separators as if they were editable slots
- hiding active focus/outline states
