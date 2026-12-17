# Badge Styling

## Overview

`Badge` styling is concentrated in one compact surface with appearance and semantic variant variables; its height comes from the line around it.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--badge-size` | `Badge` | Height and minimum width, `1lh` by default: the line height of the text around the badge. The padding and corners follow it. |
| `--badge-font-size` | `Badge` | Text size; by default the size of the `label` style, 14px, never larger than the text around the badge and at most the line height less `--spacing-3`. |
| `--badge-background-color` | `Badge` | Background color. |
| `--badge-border-color` | `Badge` | Outline color. |
| `--badge-color` | `Badge` | Text color. |
| `--badge-chroma-ratio` | `Badge` | Chroma added to the accent color in the tinted background. |

## Part-Level Variables

- `Badge`: owns the entire badge surface.

## State And Variant Interaction

- The badge inherits the font from the text around it and takes the size of the `label` style, 14px, shrinking to the text around it when that is smaller: 14px next to `body` text. On a tight line it also leaves `--spacing-3` of the line height around its text, so inside `caption`, 12px on a 16px line, it is 10px. `--badge-font-size` sets a size of its own, also for every badge of a theme.
- The badge is as high as the line it sits in, so inside text it does not push the lines apart: 26px in the `body` style of the theme, 24px on a 24px line. It inherits the line height for that, so the text inside follows the line height of its surroundings too.
- `appearance` changes fill, surface, outline, or ghost treatment.
- `variant` changes the semantic color family.

## Examples

A height of its own, independent of the line, takes `--badge-size` alone: with `size='xs'` and this class, a counter has 12px text in a 20px badge, and the padding and corners follow the new height.

<!-- example: badge/examples.css -->
```css
.counter {
  --badge-size: 1.25rem;
}
```
<!-- /example -->

<!-- example: badge/styling-examples.css -->
```css
.brandBadge {
  --badge-br-ratio: 0.5;
}
```
<!-- /example -->

## Do Not Override

- Do not stretch the badge into a paragraph container.
- Do not rely on color alone to carry meaning.
- Do not invent custom variants without matching styles.
