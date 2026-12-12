# Alert Styling

## Overview

`Alert` styles one surface. The icon and the `Text` inside it take the color of the variant.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--alert-background-color` | `Alert` | Surface background. |
| `--alert-color` | `Alert`, `Text` and icons inside it | Foreground color. |
| `--alert-border-color` | `Alert` | Border treatment. |
| `--alert-chroma-ratio` | `Alert` | Chroma added to the accent color in the tinted background. |

## Part-Level Variables

- `Alert`: root message surface, a row with `--spacing-8` between its children and a padding of `--spacing-8` by `--spacing-10`, which does not depend on the viewport width.
- Icons and `Text` inside it inherit the color of the variant; a `color` of your own overrides it.
- `AlertIcon`: `--icon-size: 1.125em` from the alert text, moved down to the middle of the first line, usually the title, and it does not shrink next to long text. `textStyle` on `Alert` sets that line, `label-lg` by default; a `size` on `AlertIcon` overrides the size and keeps it in the middle.
- `AlertContent`: a grid column with `--spacing-2` between its children that takes the rest of the row and can shrink below its content, so long words can wrap.

## State And Variant Interaction

- `variant` changes semantic color family.
- `appearance` changes whether the alert reads as filled or bordered surface.
- The content inherits the color rather than defining separate visual systems.

## Examples

<!-- example: alert/examples.css -->
```css
.brandAlert {
  --alert-border-color: var(--border-color);
}
```
<!-- /example -->

<!-- example: alert/styling-examples.css -->
```css
.softAlert {
  --alert-background-color: var(--surface-primary);
}
```
<!-- /example -->

## Do Not Override

- Do not rely on icon color alone to distinguish severity.
- Do not restyle alert into a card-like layout surface without reconsidering component choice.
- Do not remove enough contrast that feedback severity becomes ambiguous.
