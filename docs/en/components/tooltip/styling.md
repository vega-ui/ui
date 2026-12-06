# Tooltip Styling

## Overview

`Tooltip` styling is driven by floating-surface semantics. The component should stay visually lighter than `Popover` and significantly lighter than modal overlays.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--surface-floating-base` | `TooltipContent` | Tooltip surface color, glass over the content beneath. |
| `--surface-shadow` | `TooltipContent` | Floating elevation. |
| `--surface-floating-veil` | `TooltipContent` | How much of the surface color the glass keeps, `77%`; `100%` with `prefers-reduced-transparency: reduce`; see [floating surfaces](../../styling/themes.md#floating-surfaces). |
| `--surface-floating-backdrop` | `TooltipContent` | Blur of the content beneath, `blur(16px)`; `none` with `prefers-reduced-transparency: reduce`. |
| `--text-color` | `TooltipContent` | Readable tooltip text. |

## Part-Level Variables

- `TooltipContent` uses floating surface semantics.

## State And Variant Interaction

- Most variation comes from placement and content length, not a large variable API.
- Styling should keep the tooltip distinct from action-heavy popovers.

## Examples

<!-- example: tooltip/examples.css -->
```css
.brand-theme {
  --surface-floating-base: oklch(24% 0.005 285);
  --text-color: oklch(100% 0 0);
}
```
<!-- /example -->

## Do Not Override

- Do not turn tooltip styling into a pseudo-popover with task-heavy content.
- Do not flatten color and shadow until the tooltip loses its floating hint-like character.
