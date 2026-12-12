# ColorSwatch

## Профиль документа

`primitive`

## Кратко

`ColorSwatch` показывает цвет в круге поверх шахматки, которая просвечивает сквозь полупрозрачный цвет. Он принимает любой цвет CSS через `color` или `''` — «без цвета», нарисованный перечёркнутым, — либо показывает цвет окружающего `ColorPicker` или `ColorField`. Он декоративный: `<span>` без роли — для превью цвета рядом с текстом, в поле или в пикере.

## Импорт

```tsx
import {
  ColorSwatch,
  type ColorSwatchProps,
  type ColorSwatchSize,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `ColorSwatchProps`
- `ColorSwatchSize`

## Базовое использование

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

`color` принимает любой цвет CSS, поэтому токен дизайна вроде `var(--color-blue-500)` следует теме. Название и токен рядом с каждым образцом говорят, что это за цвет; образец только показывает его.

## Варианты

- Размеры: `xs`, `sm`, `md`, `lg`, `xl`
- Круг по умолчанию или скруглённый квадрат с `--color-swatch-br-ratio` меньше `1`
- Собственный цвет через `color` или цвет окружающего `ColorPicker` или `ColorField`
- Без цвета, перечёркнутый: `color=''` или `ColorPicker` либо `ColorField` со значением `''`

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- [ColorPicker](../color-picker/index.md), [ColorField](../color-field/index.md) и [ColorSwatchPicker](../color-swatch-picker/index.md)

## Пограничные случаи

- Без `color` и вне `ColorPicker` или `ColorField` образец чёрный.
- `color=''` рисует «без цвета»: диагональную линию поверх фона, с `data-empty` на элементе. Внутри `ColorPicker` или `ColorField` со значением `''` — например, `ColorField`, пока введённый текст не является целым цветом, — образец рисуется так же.
- Сквозь полупрозрачный цвет, например `#007aff40`, видна шахматка.
- `color` важнее цвета окружающего пикера: образец с `color` внутри `ColorPicker` показывает свой цвет.

## Частые ошибки

- Использование образца как элемента управления: у него нет роли, и он не получает фокус. Для палитры с выбором используйте `ColorSwatchPicker`.
- Значимый цвет, например цвет товара, показан голым образцом без текста и `aria-label`.
- Собственная строка в `size` без стилей для неё: образец остаётся размера `md`.
