# Popover Styling

## Overview

`Popover` styling is based mainly on floating surface semantics. Most customization should preserve the sense that the content is brief, elevated, and anchored.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--surface-floating-base` | `PopoverContent` | Popover surface color, glass over the content beneath. |
| `--surface-shadow` | `PopoverContent` | Floating elevation, always on; remove it with `box-shadow: none` on your class. |
| `--surface-floating-veil` | `PopoverContent` | How much of the surface color the glass keeps, `80%`; `100%` with `prefers-reduced-transparency: reduce`; see [floating surfaces](../../styling/themes.md#floating-surfaces). |
| `--surface-floating-backdrop` | `PopoverContent` | Blur of the content beneath, `blur(16px)`; `none` with `prefers-reduced-transparency: reduce`. |

## Part-Level Variables

- `PopoverContent` uses floating-surface theme semantics rather than a large `--popover-*` variable set.

## State And Variant Interaction

- Content density often has more impact than token changes, so spacing and width choices matter as much as color.

## Examples

<!-- example: popover/examples.css -->
```css
.brand-theme {
  --surface-floating-base: oklch(99.2% 0.006 80);
  --surface-shadow: 0 20px 60px oklch(20% 0.02 60 / 0.14);
}
```
<!-- /example -->

## Do Not Override

- Do not restyle the popover into a pseudo-dialog without changing the component choice itself.
- Do not flatten the shadow and surface contrast until the floating layer loses its anchor-like feel.
