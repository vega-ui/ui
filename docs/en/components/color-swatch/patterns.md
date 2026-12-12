# ColorSwatch Patterns

## Color Next To Its Name

When to use:

- A palette, a legend, a tag list or a settings summary shows colors with names or values.

Composition notes:

- Put the name, and the value when users copy it, next to the swatch; the swatch stays decorative.
- Pass design tokens as `var(--…)` so the swatch follows the theme.
- Use `size='xs'` or `'sm'` in dense rows, and the same size in every row.

Trade-offs:

- The text carries the meaning, so the swatch needs no name.
- Two similar colors look alike; the text tells them apart.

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

## Preview Of The Color Being Edited

When to use:

- A `ColorPicker` or a `ColorField` edits a color, and users need to see it next to the title, in the field or in a trigger button.

Composition notes:

- Leave `color` out: the swatch follows the enclosing picker or field.
- In a `ColorField`, put the swatch before the input with a token margin, or inside `ColorFieldTrigger`.
- Expect no color, struck through, in a `ColorField` while the typed text is incomplete.

Trade-offs:

- No state to wire up.
- The swatch only previews; the field or the picker carries the value and its name.

<!-- example: color-swatch/swatch-in-a-color-field.tsx -->
```tsx
import {
  ColorField,
  ColorFieldInput,
  ColorSwatch,
  HelperText,
  Label,
} from '@vega-ui/react';

export default function SwatchInAColorField() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 240 }}>
      <Label htmlFor='link-color'>Link color</Label>
      <ColorField defaultValue='#0a84ff'>
        <ColorSwatch size='xs' style={{ marginInlineStart: 'var(--spacing-6)' }} />
        <ColorFieldInput id='link-color' placeholder='#rrggbb' aria-describedby='link-color-hint' />
      </ColorField>
      <HelperText id='link-color-hint'>Six hex digits, like #0a84ff.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Colors As Information

When to use:

- The colors are data, such as product variants or calendar colors, and no text names them on screen.

Composition notes:

- Give each swatch `role='img'` and an `aria-label` with the color name, and a `title` for pointer users.
- Group the swatches with `role='group'` and a name that says what they belong to.

Trade-offs:

- Compact rows without visible labels.
- Users who cannot tell the colors apart rely on the names; keep them descriptive.

<!-- example: color-swatch/product-color-options.tsx -->
```tsx
import { ColorSwatch, Text } from '@vega-ui/react';

const products = [
  {
    name: 'Everyday Tote',
    price: '$48',
    colors: [
      { name: 'Sand', value: '#d6c4a8' },
      { name: 'Olive', value: '#6b7247' },
      { name: 'Black', value: '#1c1c1e' },
    ],
  },
  {
    name: 'Weekend Duffel',
    price: '$96',
    colors: [
      { name: 'Navy', value: '#1e3a5f' },
      { name: 'Rust', value: '#b5562b' },
    ],
  },
];

export default function ProductColorOptions() {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
      {products.map((product) => (
        <li key={product.name} style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 'var(--spacing-3) var(--spacing-8)' }}>
          <Text textStyle='label-lg'>{product.name}</Text>
          <Text textStyle='body' style={{ fontVariantNumeric: 'tabular-nums' }}>{product.price}</Text>
          <div role='group' aria-label={`${product.name} colors`} style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
            {product.colors.map((color) => (
              <ColorSwatch key={color.name} role='img' aria-label={color.name} title={color.name} color={color.value} size='xs' />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
```
<!-- /example -->
