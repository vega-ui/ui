# ColorSwatch: анатомия

## Обзор

`ColorSwatch` — один `<span>`, залитый цветом поверх шахматки, с тонкой внутренней рамкой, которая сохраняет светлые цвета видимыми на светлой поверхности, а тёмные — на тёмной. С `asChild` он рисует тот же образец на единственном дочернем элементе, например на ссылке или кнопке; так `ColorSwatchPickerItem` рисует свою нативную радиокнопку.

## Обязательные части

### `ColorSwatch`

Обязательный. Владеет цветом, размером и скруглением углов. Детей у него нет.

## Необязательные части

`ColorSwatch` не предоставляет публичных дочерних частей.

## Порядок композиции

1. Необязательный `ColorPicker` или `ColorField`, который даёт цвет
2. `ColorSwatch`

## Допустимые паттерны композиции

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

Образец без `color` внутри `ColorPicker`, внутри `ColorField` перед полем или внутри `ColorFieldTrigger` показывает редактируемый цвет; см. [Примеры](./examples.md#пограничный-случай).

## Недопустимые паттерны композиции

### Дети внутри образца

Образец — пустая поверхность. Ставьте подписи и значения рядом с ним, а не внутрь.

### Образец как кнопка или радиокнопка

Образец не получает фокус и не имеет состояния. Оберните его в `Button` или используйте `ColorSwatchPicker` для выбора цвета.

### Значимый образец без имени

Когда цвет сообщает только образец, задайте ему `role='img'` и `aria-label`.
