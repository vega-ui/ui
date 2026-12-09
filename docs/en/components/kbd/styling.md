# Kbd Styling

## Overview

`Kbd` draws a small plate on top of the shared `Text` model, with the same fill as `Code`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--fills-secondary` | root | plate background |
| `--label-secondary` | `--t-color` mapping | key text color |
| `--br-ratio` | root | corner radius relative to the line height |

## Part-Level Variables

### Root

The root sets:

- `background-color: var(--fills-secondary)` with no border
- `--t-color: var(--label-secondary)` for the text color
- `padding-inline: .35em` and `border-radius: calc(1lh * var(--br-ratio))`
- `min-width: 1lh`, so a single glyph sits on a square plate
- `white-space: nowrap`, so a key never breaks inside

Inside [KbdShortcut](../kbd-shortcut/styling.md), `Kbd` loses its plate and takes the size of the shortcut.

## State And Variant Interaction

- `Kbd` has no state variants.
- `size` changes the plate proportions together with the text, because padding and radius are relative to the font.

## Examples

### Size inside surrounding text

`Kbd` has its own `size`, 3 by default, and does not inherit the size of the text around it. Pass the same `size` as the surrounding `Text` or `Heading`.

<!-- example: kbd/sizes.tsx -->
```tsx
import { Heading, Kbd, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text size={2}>
        Default size inside small text: <Kbd>Esc</Kbd>
      </Text>
      <Text size={2}>
        Matched to the text: <Kbd size={2}>Esc</Kbd>
      </Text>
      <Heading as='h3' size={6}>
        Press <Kbd size={6}>Tab</Kbd> to move on
      </Heading>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- the background to a fill that blends into the surface around the key
- `white-space` so a key name breaks across lines
- the text color to a contrast below the surrounding text
