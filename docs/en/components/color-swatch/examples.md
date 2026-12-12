# ColorSwatch Examples

## Basic

### Basic: theme palette

A list of palette tokens: each swatch takes a token through `color`, so it follows the light and dark theme, and the name and the token next to it say what the color is.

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

## Edge

### Edge: translucent tints

Tints with an alpha show the checkerboard through them, so users see that the color is translucent. The value under each swatch is the exact color.

<!-- example: color-swatch/translucent-overlays.tsx -->
```tsx
import type { CSSProperties } from 'react';
import { ColorSwatch, Text } from '@vega-ui/react';

const overlays = [
  { name: 'Selection', value: '#007aff40' },
  { name: 'Highlight', value: '#ffcc0066' },
  { name: 'Success', value: '#34c75933' },
  { name: 'Danger', value: '#ff3b3033' },
];

export default function TranslucentOverlays() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      {overlays.map((overlay) => (
        <figure key={overlay.name} style={{ display: 'grid', justifyItems: 'center', gap: 'var(--spacing-3)', margin: 0 }}>
          <ColorSwatch color={overlay.value} size='xl' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <figcaption style={{ display: 'grid', justifyItems: 'center' }}>
            <Text textStyle='label'>{overlay.name}</Text>
            <Text textStyle='caption' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>{overlay.value}</Text>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
```
<!-- /example -->

### Edge: swatch in a color field

A swatch without `color` inside a `ColorField` shows the color being typed. Clear a digit: while the text is not a whole color the value is `''`, and the swatch is struck through as no color.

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

### Edge: meaningful swatches

In a product list the swatches are the only place that tells the available colors, so each one gets `role='img'` and an `aria-label` with the color name, and the row is a named group.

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
