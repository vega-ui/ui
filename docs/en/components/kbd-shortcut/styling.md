# KbdShortcut Styling

## Overview

`KbdShortcut` draws one plate for a whole shortcut, the same plate as a single [Kbd](../kbd/styling.md), and turns the `Kbd` inside into plain glyphs.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--fills-secondary` | root | plate background |
| `--label-secondary` | `color` | key text color |
| `--br-ratio` | root | corner radius relative to the line height |

## Part-Level Variables

### Root

The root sets:

- `background-color: var(--fills-secondary)`, `padding-inline: .35em` and `border-radius: calc(1lh * var(--br-ratio))`
- `color: var(--label-secondary)` for the text color
- `display: inline-flex` with a `0.2em` gap and `white-space: nowrap`
- `direction: ltr`, so the keys keep their order in right-to-left text

### `kbd` children

The `Kbd` inside lose their background, padding, radius and minimum width, and take the font size and line height of `KbdShortcut`.

## State And Variant Interaction

- `KbdShortcut` has no state variants.
- `textStyle` changes the plate and the keys together.

## Examples

### Size inside surrounding text

Without `textStyle`, `KbdShortcut` takes the size of the text around it. Pass `textStyle` only to set another text style.

<!-- example: kbd-shortcut/sizes.tsx -->
```tsx
import { Heading, Kbd, KbdShortcut, Text } from '@vega-ui/react';

export default function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <Text textStyle='body-sm'>
        Default size inside small text:{' '}
        <KbdShortcut>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Text textStyle='body-sm'>
        Matched to the text:{' '}
        <KbdShortcut textStyle='body-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Text>
      <Heading as='h3' textStyle='heading-sm'>
        Save with{' '}
        <KbdShortcut textStyle='heading-sm'>
          <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
        </KbdShortcut>
      </Heading>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- the background to a fill that blends into the surface around the shortcut
- `white-space` or `display` so the shortcut breaks across lines
