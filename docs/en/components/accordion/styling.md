# Accordion Styling

## Overview

`Accordion` styling is split across the root list, the trigger, the content spacing, and the icon rotation state. The public styling contract is small and relies heavily on theme tokens and inherited typography.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--disabled-opacity` | `AccordionTrigger` | Dimming of a disabled trigger. |
| `--focus-color` | `AccordionTrigger` | Focus outline color. |
| `--spacing-4` | `AccordionContent` | Open content bottom spacing. |
| `--accordion-trigger-padding-block` | `AccordionTrigger` | Size-driven block padding of the trigger. |
| `--accordion-header-font-size`, `--accordion-header-line-height`, `--accordion-header-font-weight`, `--accordion-header-letter-spacing` | `AccordionHeader` | Size-driven heading text, used while the header has no `textStyle`. |
| `--accordion-icon-size` | `AccordionIcon` | Size-driven icon size, unless the icon has its own `size`. |
| `--transition-state-delay` | `AccordionIcon` | Open and close rotation timing. |

## Part-Level Variables

- `Accordion`: resets list layout and spacing. It has `data-size` and sets the `--accordion-*` variables for its size; an `AccordionItem` with its own `size` has `data-size` and sets them for itself. The parts inherit them.
- `AccordionTrigger`: controls full-width layout, inherited typography, and focus ring.
- `AccordionContent`: adds open-state spacing rather than owning a large visual surface.
- `AccordionIcon`: rotates while its trigger has `aria-expanded="true"`, `:where([aria-expanded='true']) > .icon`, and inherits surrounding color. Style the turn with `[aria-expanded='true'] > .myIcon`.

## State And Variant Interaction

- Size variants map to different trigger paddings.
- Open state mostly affects icon rotation and content spacing rather than colors.
- `:disabled` on a trigger keeps its colors and dims it with `opacity: var(--disabled-opacity)`.
- Rich trigger content should preserve spacing and full-width alignment even when badges or counters are added.

## Examples

<!-- example: accordion/examples.css -->
```css
.compactAccordion {
  --spacing-6: 12px;
  --spacing-7: 14px;
  --spacing-8: 16px;
}
```
<!-- /example -->

<!-- example: accordion/styling-examples.css -->
```css
.brandAccordion {
  --focus-color: var(--fills-primary);
  --transition-state-delay: 180ms;
}
```
<!-- /example -->

## Do Not Override

- Do not remove the trigger focus outline without a replacement.
- Do not shrink the trigger hit area until only the text or icon feels clickable.
- Do not hide collapsed content with `display: none` through a `[hidden]` selector: the content is hidden with `hidden="until-found"`, which find in page needs, and `[hidden]` also matches it.
- Do not treat icon rotation as the only open-state signal if labels are already ambiguous.
