# Sheet Styling

## Overview

`Sheet` styling is driven by overlay surface semantics and content layout rather than a large public variable surface. Most changes should preserve the handle, surface separation, and snap-point readability.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--surface-primary` | `SheetContent` | Main sheet surface. |
| `--sheet-background` | `SheetContent` | Color of the sheet surface; defaults to `--surface-primary`. |
| `--separator-opaque` | `SheetHandle` | Handle color. |
| `--overlay` | `SheetContent::backdrop` | Backdrop dimming. |
| `--sheet-inset` | `SheetContent` | Gap at the sides and the bottom while the sheet rests below the top of the viewport; `0` keeps the sheet full width. |
| `--sheet-max-width` | `SheetContent` | Widest the sheet gets, centered on a wider screen; `600px` by default. |
| `--sheet-padding-inline` | `SheetContent` | Side padding of the content inside the floating surface, `clamp(var(--spacing-12), 3vw, var(--spacing-16))` by default; `--sheet-inset` is added to it. |
| `--sheet-safe-area-bottom` | `SheetContent` | Bottom safe area: added to the bottom padding and to pixel snap points; `env(safe-area-inset-bottom, 0px)` by default. Set it when your page keeps its own bottom inset. |
| `--sheet-shadow` | `SheetContent` | Shadow of the surface; `none` on a modal sheet, a soft shadow on a non-modal one, which has no backdrop to set it apart. |
| `--sheet-shadow-reach` | `SheetContent` | How far past the top and the sides of the surface the shadow may paint; `0px` on a modal sheet, `var(--spacing-16)` on a non-modal one. Raise it with a larger `--sheet-shadow`. The shadow is cut at the bottom edge of the card, which clips the content below it. |

## Part-Level Variables

- `SheetContent` uses theme surface tokens plus internal sizing rules. It is a flex column with horizontal padding `--sheet-padding-inline` and bottom padding `var(--spacing-12)` plus `--sheet-safe-area-bottom`, so content needs no wrapper; a scrollable region is an element with `overflow: auto`.
- `SheetHandle` relies on separator styling semantics.
- Give a scrollable area inside the sheet `overscroll-behavior: contain`, so that its scroll does not chain to the page behind.
- The surface of the sheet is a separate layer behind its content. Set its color with `--sheet-background` on `SheetContent`, not `background`. The `::after` of `SheetContent` is part of it, so it is not available for your own styles.
- Set the `--sheet-*` variables on `SheetContent` itself: a value from an ancestor does not reach them.
- Change the side padding with `--sheet-padding-inline`, not `padding` or `padding-inline`: these replace the `--sheet-inset` that `SheetContent` adds to its side padding, and the content no longer keeps clear of the edges of the floating surface.
- The backdrop is the `::backdrop` of `SheetContent`. It always uses `--overlay` and has no blur. Style it through the `SheetContent` class: `.my-sheet::backdrop { background: none; }` leaves the page visible while the sheet stays modal, and `backdrop-filter: blur(16px)` adds a blur.
- Like an iOS sheet, `SheetContent` floats as a card with rounded corners, `--sheet-inset` (default `var(--spacing-8)`) clear of the sides and the bottom, while it rests below the top of the viewport, and widens to the edges as it rises to the top. The content keeps its width throughout, so it does not reflow between snap points: `SheetContent` adds `--sheet-inset` to its side padding. At a lower snap point the part below the gap is clipped, so the card grows from its bottom edge as it rises. Set `--sheet-inset: 0` to keep it full width. A sheet as tall as the viewport is always full width.
- `SheetContent` sets `--sheet-expansion` on itself, and it is not inherited: `0` at its lowest position and `1` when its top reaches the top of the viewport, following the drag. Use it for your own styles that change as the sheet rises, and read `data-dragging` to skip transitions while the finger moves. To read it in a child or `::before`, copy it to your own variable on `SheetContent`; that variable is inherited, so everything inside recalculates its style on every move of a drag.

<!-- example: sheet/part-level-variables.css -->
```css
.full-width-sheet {
  --sheet-inset: 0;
}

.sheet-with-top-line {
  --top-line-opacity: var(--sheet-expansion);
}

.sheet-with-top-line::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: var(--separator-opaque);
  opacity: var(--top-line-opacity);
}
```
<!-- /example -->

## State And Variant Interaction

- Snap points and closability are interaction contracts.
- `background` and `backdrop-filter` on the `::backdrop` change the backdrop presentation, not the modal behavior.
- Styling should keep the handle visible enough that the sheet still reads as draggable where that behavior exists.

## Examples

<!-- example: sheet/examples.css -->
```css
.brand-theme {
  --surface-primary: oklch(99.2% 0.006 80);
  --separator-opaque: oklch(45% 0.02 75 / 0.35);
}
```
<!-- /example -->

### Apple-like header

The header with a small title and a 24px round close button in the corner is plain composition: a `Heading` with `textStyle='title'`, and `SheetClose asChild` around a `Button` with `square` placed absolutely in the top end corner (`position: absolute`, `insetBlockStart: 16`, `insetInlineEnd: 'calc(16px + var(--sheet-inset, var(--spacing-8)))'`, since the surface keeps `--sheet-inset` clear of the sides of the `<dialog>`); the open modal `<dialog>` is its containing block. `Button` has no size for this; the round 24px button comes from two CSS variables set on it, `--button-size: 24px` and `--button-br-ratio: 0.5`, with `Icon size='xs'` inside.

## Do Not Override

- Do not style the handle so subtly that drag affordance disappears.
- Do not treat snap-point behavior as a pure styling concern.
- Do not flatten the sheet surface until it visually merges with page content.
