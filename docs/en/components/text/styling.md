# Text Styling

## Overview

`Text` inherits its color, font, size, line height and weight like a native `<span>`. `textStyle` picks one of the theme text styles instead; see [Text styles](../../styling/typography.md#text-styles).

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--text-color` | inherited from the theme class | default readable text color |
| `--font-family` | inherited from the theme class | body font family |
| `--text-<style>-font-size`, `--text-<style>-line-height`, `--text-<style>-font-weight`, `--text-<style>-letter-spacing` | `[data-text-style]` | values of each text style |

## Part-Level Variables

### Root

The root consumes:

- the inherited `color`, `font-family`, `font-size` and `line-height`: `.light` and `.dark` set them to `--text-color`, `--font-family` and the `body` style
- the tokens of its style when `textStyle` is set

## State And Variant Interaction

- `textStyle` renders as `data-text-style`; the theme styles it with zero specificity, so a class on the `Text` wins
- without `textStyle` the text keeps the size, line height and weight of its parent
- `Text` does not define dedicated error or disabled variants; those are usually expressed through color overrides

## Examples

### Local color override

`Text` inherits `color`: set on a wrapper, it recolors every `Text` inside, and a single `Text` can override it again.

<!-- example: text/local-color-override.tsx -->
```tsx
import { Text } from '@vega-ui/react';

export default function LocalColorOverride() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%' }}>
      <Text textStyle='body'>Starter plan, billed monthly</Text>
      <div style={{ display: 'grid', gap: 'var(--spacing-1)', color: 'var(--label-secondary)' }}>
        <Text textStyle='body-sm'>Renews on April 1</Text>
        <Text textStyle='body-sm'>Visa ending in 4242</Text>
        <Text textStyle='body-sm' style={{ color: 'var(--color-error)' }}>
          Card expires this month
        </Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

### Text styles

A lead paragraph, body copy and fine print use the `body-lg`, `body` and `caption` styles instead of arbitrary font sizes, so line heights stay consistent.

<!-- example: text/larger-body-copy.tsx -->
```tsx
import { Text } from '@vega-ui/react';

export default function LargerBodyCopy() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: '60ch' }}>
      <Text asChild textStyle='body-lg'>
        <p>Ship design changes to every product from one set of tokens.</p>
      </Text>
      <Text asChild textStyle='body'>
        <p>Update a color or radius once and every app that uses the theme picks it up on the next build.</p>
      </Text>
      <Text asChild textStyle='caption' style={{ color: 'var(--label-tertiary)', marginBlockStart: 'var(--spacing-2)' }}>
        <p>Prices exclude VAT. Annual plans are billed upfront.</p>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Do Not Override

- bypassing the text styles with arbitrary hard-coded font sizes
- making primary body copy use placeholder-like colors by default
