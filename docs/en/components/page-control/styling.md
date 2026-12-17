# PageControl Styling

## Overview

`PageControl` styling is driven by size-specific dot dimensions and item-level background tokens. `PageControlProgress` extends the same dot model with width animation.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--page-control-item-size` | root, items and progress | base dot size; `size` sets it on the root through `data-size`, and the items inherit it |
| `--page-item-background-color` | items/progress | default background |
| `--page-item-background-color-hover` | items | hover state |
| `--page-item-background-color-active` | items/progress | active state |
| `--duration` | progress item | animation duration |
| `--focus-color` | items | focus outline |

## Part-Level Variables

### Root

The root sets row layout, gap, and `touch-action: none`. `size` sets `data-size` on the root, which sets `--page-control-item-size`: 8px for `sm`, 12px for `md`, 16px for `lg`.

### Item

`PageControlItem` takes its circular dot dimensions from the inherited `--page-control-item-size` and sets the active background. `size` on an item sets `data-size` on it and overrides the size of the root.

### Progress Item

`PageControlProgress` expands width when active and animates its fill through the `::after` pseudo-element.

## State And Variant Interaction

- size controls dot diameter
- active state changes the base background
- progress items use `--duration` to control the animated fill

## Examples

### Large page control

<!-- example: page-control/large-page-control.tsx -->
```tsx
import { PageControl, PageControlItem } from '@vega-ui/react';

export default function LargePageControl() {
  return (
    <PageControl size='lg' defaultActive={0} aria-label='Onboarding screens'>
      <PageControlItem index={0} aria-label='Welcome' />
      <PageControlItem index={1} aria-label='Connect your calendar' />
      <PageControlItem index={2} aria-label='Invite your team' />
    </PageControl>
  );
}
```
<!-- /example -->

## Do Not Override

- removing focus visibility from items
- using progress width animation when the product does not actually advance over time
