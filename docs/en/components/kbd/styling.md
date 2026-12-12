# Kbd Styling

## Overview

`Kbd` draws a small plate on top of the shared `Text` model, with the same fill as `Code`.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--fills-secondary` | root | plate background |
| `--label-secondary` | `color` | key text color |
| `--br-ratio` | root | corner radius relative to the line height |

## Part-Level Variables

### Root

The root sets:

- `background-color: var(--fills-secondary)` with no border
- `color: var(--label-secondary)` for the text color
- `padding-inline: .35em` and `border-radius: calc(1lh * var(--br-ratio))`
- `min-inline-size: 1lh`, so a single glyph sits on a square plate
- `white-space: nowrap`, so a key never breaks inside

Inside [KbdShortcut](../kbd-shortcut/styling.md), `Kbd` loses its plate and takes the size of the shortcut.

## State And Variant Interaction

- `Kbd` has no state variants.
- `textStyle` changes the plate proportions together with the text, because padding and radius are relative to the font.

## Examples

### Size inside surrounding text

Without `textStyle`, `Kbd` takes the size of the text around it. Pass `textStyle` only to set another text style.

<!-- example: kbd/sizes.tsx -->
```tsx
import { Heading, Kbd, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text: <Kbd>Esc</Kbd>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text: <Kbd textStyle='body-sm'>Esc</Kbd>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        Press <Kbd textStyle='heading-sm'>Tab</Kbd> to move on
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
