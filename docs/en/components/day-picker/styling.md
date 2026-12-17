# DayPicker Styling

## Overview

`DayPicker` does not define a large component-local CSS surface. Most visual behavior is inherited from `Grid` and the exported item and layout primitives it composes.

## Public CSS Variables

There are no significant day-picker-specific public CSS variables in the current implementation.

Theme-level color and surface behavior should come from [Themes](../../styling/themes.md) and [Tokens](../../styling/tokens.md), not from custom `--day-picker-*` variables.

## Part-Level Variables

### Root

The root is primarily behavioral, not visual. It coordinates date math, selection mode, and visible period.

The root has `data-size` and `data-variant`. For each size it sets `--grid-item-size`, `--grid-item-font-size` and `--grid-item-line-height`, and for each variant `--grid-item-selected-color` and `--grid-item-selected-background-color` with its `-hover` and `-active`; the items inherit them unless they set their own `size` or `variant`.

### Layout / Scroller Content

Visual layout comes from composed grid and scroller parts rather than a dedicated root style module.

Day-cell appearance comes from `GridItem` and calendar shared parts.

## Day Attributes

Besides the `aria-selected`, `aria-disabled`, and `data-range` of `Grid`, the day cells carry two attributes of their own:

- `data-outside-month` — a day of another month shown by `includeOverflowDays`. The built-in look dims it with `opacity: var(--disabled-opacity)` while it is not selected; it keeps the hover and the pointer of any day.
- `data-empty` — an empty cell around the month without `includeOverflowDays`. The built-in look takes it out of pointer events, so it has no hover.

When a range or a week goes on into another month, the empty cells of the row where it crosses get `data-range="between"`, so the band runs to the end of the row (and from its start in the next month) instead of stopping at the last day. With `includeOverflowDays` the days of other months inside the range are selected days with their own `data-range`.

```css
.my-day-picker [data-outside-month]:not([aria-selected='true']) {
  color: var(--label-tertiary);
  opacity: 1;
}
```

## State And Variant Interaction

- Selection, disabled, and active appearance primarily come from the underlying picker primitives.
- Period changes affect rendered grid content, not a separate style token layer.
- Custom item rendering should preserve visible affordances for selected, unavailable, and out-of-period days.

## Examples

### Size and variant

`size` sets the cell size and font, `variant` the selected state: `secondary` (the default) and `primary` side by side. Both are props of the root, not CSS variables.

<!-- example: day-picker/size-and-variant.tsx -->
```tsx
import { DayPicker, DayPickerCell, DayPickerLayout } from '@vega-ui/react';

export default function SizeAndVariant() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-16)', alignItems: 'start' }}>
      <DayPicker aria-label='Secondary, extra small' locale='en-US' defaultValue='2026-11-18'>
        <DayPickerLayout>
          <DayPickerCell />
        </DayPickerLayout>
      </DayPicker>
      <DayPicker aria-label='Primary, medium' locale='en-US' size='md' variant='primary' defaultValue='2026-11-18'>
        <DayPickerLayout>
          <DayPickerCell />
        </DayPickerLayout>
      </DayPicker>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- inventing a day-picker token contract that is not present in source
- assuming the root alone owns all visual styling
