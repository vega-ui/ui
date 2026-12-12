# ColorSwatch Anatomy

## Overview

`ColorSwatch` is a single `<span>` filled with a color over a checkerboard, with a thin inner border that keeps light colors visible on a light surface and dark colors on a dark one. With `asChild` it draws the same swatch on its only child instead, such as a link or a button; `ColorSwatchPickerItem` draws its native radio button this way.

## Required Parts

### `ColorSwatch`

Required. Owns the color, the size and the corner rounding. It has no children.

## Optional Parts

`ColorSwatch` does not expose public child parts.

## Composition Order

1. Optional `ColorPicker` or `ColorField`, which gives the color
2. `ColorSwatch`

## Valid Composition Patterns

<!-- example: color-swatch/basic-usage.tsx -->
```tsx
import type { CSSProperties } from 'react';
import { ColorSwatch, Text } from '@vega-ui/react';

const palette = [
  { name: 'Blue', token: '--color-blue-500' },
  { name: 'Green', token: '--color-green-500' },
  { name: 'Orange', token: '--color-orange-500' },
  { name: 'Red', token: '--color-red-500' },
  { name: 'Purple', token: '--color-purple-500' },
];

export default function BasicUsage() {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      {palette.map((color) => (
        <li key={color.token} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch color={`var(${color.token})`} size='sm' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <Text textStyle='label-lg'>{color.name}</Text>
          <Text textStyle='body-sm' style={{ marginInlineStart: 'auto', color: 'var(--label-secondary)' }}>
            <code>{color.token}</code>
          </Text>
        </li>
      ))}
    </ul>
  );
}
```
<!-- /example -->

A swatch without `color` inside a `ColorPicker`, inside a `ColorField` before the input, or inside a `ColorFieldTrigger` shows the color being edited; see [Examples](./examples.md#edge).

## Invalid Composition Patterns

### Children inside a swatch

The swatch is an empty surface. Put labels and values next to it, not inside.

### A swatch as a button or a radio

A swatch takes no focus and has no state. Wrap it in a `Button`, or use `ColorSwatchPicker` for a choice of colors.

### A meaningful swatch without a name

When only the swatch tells the color, give it `role='img'` and an `aria-label`.
