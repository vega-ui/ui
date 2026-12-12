# ColorSwatch: паттерны

## Цвет рядом со своим названием

Когда использовать:

- Палитра, легенда, список тегов или сводка настроек показывает цвета с названиями или значениями.

Заметки по композиции:

- Ставьте название, а если его копируют — и значение, рядом с образцом; образец остаётся декоративным.
- Передавайте токены дизайна как `var(--…)`, чтобы образец следовал теме.
- В плотных рядах используйте `size='xs'` или `'sm'`, и один размер во всех рядах.

Компромиссы:

- Смысл несёт текст, поэтому образцу не нужно имя.
- Два похожих цвета выглядят одинаково; различает их текст.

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

## Превью редактируемого цвета

Когда использовать:

- `ColorPicker` или `ColorField` редактирует цвет, и пользователям нужно видеть его рядом с заголовком, в поле или в кнопке-триггере.

Заметки по композиции:

- Не передавайте `color`: образец следует окружающему пикеру или полю.
- В `ColorField` ставьте образец перед полем с отступом из токенов или внутрь `ColorFieldTrigger`.
- В `ColorField` образец перечёркнут как «без цвета», пока введённый текст неполон.

Компромиссы:

- Не нужно связывать состояние.
- Образец только показывает цвет; значение и его имя несут поле или пикер.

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

## Цвета как информация

Когда использовать:

- Цвета — это данные, например варианты товара или цвета календарей, и на экране их не называет никакой текст.

Заметки по композиции:

- Задайте каждому образцу `role='img'` и `aria-label` с названием цвета, а также `title` для пользователей указателя.
- Сгруппируйте образцы через `role='group'` с именем, которое говорит, к чему они относятся.

Компромиссы:

- Компактные ряды без видимых подписей.
- Пользователи, которые не различают цвета, полагаются на названия; делайте их описательными.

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
