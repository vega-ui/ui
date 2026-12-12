# Card Styling

## Overview

`Card` styling is concentrated in one grouped surface with appearance-driven border treatment and size-driven padding.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--card-border-color` | `Card` | Border color. |
| `--card-background-color` | `Card` | Surface background. |

## Part-Level Variables

- `Card`: owns the entire surface, padding, and radius treatment.

## State And Variant Interaction

- `size` changes padding and radius: the padding is `--spacing-8` for `sm`, `--spacing-10` for `md` and `--spacing-12` for `lg`, and does not depend on the viewport width.
- `appearance='outline'` shows border treatment.
- `appearance='transparent'` removes card-level border emphasis.

## Examples

<!-- example: card/examples.css -->
```css
.brandCard {
  --card-border-color: var(--border-color);
}

.linkCard:hover {
  --card-background-color: var(--fills-tertiary);
}
```
<!-- /example -->

<!-- example: card/styling-examples.css -->
```css
.softCard {
  --card-background-color: var(--surface-primary);
}
```
<!-- /example -->

## Do Not Override

- Do not rely on transparent cards where the parent background is visually noisy.
- Do not use card styling as a substitute for semantic heading structure.
- Do not expect the surface to solve internal spacing automatically.
