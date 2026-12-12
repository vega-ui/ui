# ColorSwatch: примеры

## Базовый

### Базовый: палитра темы

Список токенов палитры: каждый образец получает токен через `color`, поэтому следует светлой и тёмной теме, а название и токен рядом говорят, что это за цвет.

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

## Пограничный случай

### Пограничный случай: полупрозрачные оттенки

Сквозь оттенки с альфой видна шахматка, и пользователи видят, что цвет полупрозрачный. Значение под каждым образцом — точный цвет.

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

### Пограничный случай: образец в поле цвета

Образец без `color` внутри `ColorField` показывает вводимый цвет. Сотрите цифру: пока текст не является целым цветом, значение — `''`, и образец перечёркнут как «без цвета».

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

### Пограничный случай: значимые образцы

В списке товаров образцы — единственное место, где видны доступные цвета, поэтому каждый получает `role='img'` и `aria-label` с названием цвета, а ряд — названная группа.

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
