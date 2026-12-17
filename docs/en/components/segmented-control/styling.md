# SegmentedControl Styling

## Overview

`SegmentedControl` styling is split across the root track, item-level content, and the animated indicator. The indicator follows the checked segment through CSS anchor positioning — no JS measurement.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--segmented-control-size` | `SegmentedControl` | Overall control height. |
| `--segmented-control-item-padding-inline` | `SegmentedControl` | Inline padding of an item; `size` sets it on the root. |
| `--segmented-control-item-font-size`, `--segmented-control-item-line-height` | `SegmentedControl` | Type of an item; `size` sets them on the root. |
| `--segmented-control-indicator-color` | `SegmentedControl` | Indicator color; `variant` sets it on the root. |
| `--segmented-control-background-color` | `SegmentedControl` | Track background. |
| `--segmented-control-br-ratio` | `SegmentedControl` | Radius ratio of the control. |
| `--segmented-control-background-color-hover` | `SegmentedControl` | Default item background on hover. |
| `--segmented-control-background-color-active` | `SegmentedControl` | Default item background while pressed. |
| `--item-color` | `SegmentedControlItem` | Item text color. |
| `--item-background-color` | `SegmentedControlItem` | Item background. |
| `--item-background-color-hover` | `SegmentedControlItem` | Item background on hover. |
| `--item-background-color-active` | `SegmentedControlItem` | Item background while pressed. |

## Part-Level Variables

- `SegmentedControl`: root track, size model, and focus outline.
- `SegmentedControlItem`: label sizing, padding, active text treatment, and `opacity: var(--disabled-opacity)` while disabled. The active segment is the one whose radio is checked — target it with `:has(input:checked)`. Segments share the width equally and may shrink below their padding in a narrow container; text that still does not fit is clipped.
- `SegmentedControlIndicator`: animated selected-state surface.
- `SegmentedControlItemInput`: semantic carrier for native radio-group behavior.

## State And Variant Interaction

- `size` sets `data-size` on the root, which sets the height and the item font size and padding; the items inherit them through custom properties. `size` on an item sets `data-size` on it and overrides them.
- `variant` sets `data-variant` on the root, which sets `--segmented-control-indicator-color`; the indicator inherits it.
- Disabled state affects both the item styling and the indicator appearance.

## Examples

<!-- example: segmented-control/examples.css -->
```css
.compactSegments {
  --segmented-control-size: 32px;
}
```
<!-- /example -->

<!-- example: segmented-control/styling-examples.css -->
```css
.brandSegments {
  --segmented-control-background-color: var(--fills-secondary);
}
```
<!-- /example -->

## Do Not Override

- Do not hard-code indicator geometry: `left` and `width` come from the checked segment's anchor.
- Browsers without CSS anchor positioning hide the indicator and paint the checked segment's own background instead.
- Do not weaken root focus visibility.
- Do not force very uneven item padding if labels already vary in length.
