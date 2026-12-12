# ColorSwatch

## Doc Profile

`primitive`

## Summary

`ColorSwatch` shows a color in a circle, over a checkerboard that shows through a translucent color. It takes any CSS color through `color`, or `''` for no color, drawn struck through, or shows the color of the enclosing `ColorPicker` or `ColorField`. It is decorative: a `<span>` with no role, for color previews next to text, in a field or in a picker.

## Imports

```tsx
import {
  ColorSwatch,
  type ColorSwatchProps,
  type ColorSwatchSize,
} from '@vega-ui/react';
```

## Exported Types

- `ColorSwatchProps`
- `ColorSwatchSize`

## Basic Usage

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

`color` takes any CSS color, so a design token like `var(--color-blue-500)` follows the theme. The name and the token next to each swatch say what the color is; the swatch only shows it.

## Variants

- Sizes: `xs`, `sm`, `md`, `lg`, `xl`
- A circle by default, or a rounded square with `--color-swatch-br-ratio` below `1`
- A color of its own through `color`, or the color of the enclosing `ColorPicker` or `ColorField`
- No color, struck through: `color=''`, or a `ColorPicker` or `ColorField` whose value is `''`

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- [ColorPicker](../color-picker/index.md), [ColorField](../color-field/index.md) and [ColorSwatchPicker](../color-swatch-picker/index.md)

## Edge Cases

- Without `color` and outside a `ColorPicker` or `ColorField`, the swatch is black.
- `color=''` draws no color: a diagonal line over the background, with `data-empty` on the element. Inside a `ColorPicker` or `ColorField` whose value is `''`, such as a `ColorField` while the typed text is not a whole color, the swatch is drawn the same way.
- A translucent color, like `#007aff40`, shows the checkerboard through it.
- `color` wins over the color of an enclosing picker: a swatch with `color` inside a `ColorPicker` shows its own color.

## Common Mistakes

- Using a swatch as a control: it has no role and takes no focus. For a pickable palette use `ColorSwatchPicker`.
- Showing a meaningful color, such as a product color, with a bare swatch and no text or `aria-label`.
- Passing a custom `size` string without styles for it: the swatch keeps the `md` size.
