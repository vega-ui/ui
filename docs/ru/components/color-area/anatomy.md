# ColorArea: анатомия

## Обзор

`ColorArea` — [составной компонент](../../glossary.md#составной-компонент-compound-component): корень, который рисует квадрат тона и принимает указатель, бегунок, который рисует точку цвета, и два нативных input типа range, по одному на ось, которые принимают фокус и клавиши.

## Обязательные части

### `ColorArea`

Обязательная. Владеет цветом или читает его из окружающего `ColorPicker`, рисует квадрат его тона и переносит цвет в точку нажатия или перетаскивания. Рендерит `<div>` с `data-color-area`.

### `ColorAreaInput axis='x'`

Обязательная. Визуально скрытый `<input type="range">` от `0` до `100` для насыщенности. Получает фокус при нажатии и принимает клавиши обеих осей. Назовите его через `aria-label`, например «Насыщенность».

### `ColorAreaInput axis='y'`

Обязательная. Такой же input для яркости. Назовите его через `aria-label`, например «Яркость».

### `ColorAreaThumb`

Обязательна для удобной области. `<div>` в точке цвета, залитый им. Он `aria-hidden`, пропускает указатель к области и показывает кольцо фокуса, пока у любого из input есть `:focus-visible`.

## Необязательные части

Внутри области необязательных частей нет. Вокруг неё `ColorPicker` разделяет цвет с другими цветовыми частями: `ColorSlider` тона меняет тон, который показывает область, а `ColorSwatch` показывает результат.

## Порядок композиции

1. `ColorPicker`, когда цвет разделяют другие части
2. `ColorArea`
3. `ColorAreaThumb`
4. `ColorAreaInput axis='x'`
5. `ColorAreaInput axis='y'`

Input идут друг за другом в порядке Tab: сначала насыщенность, затем яркость.

## Допустимые паттерны композиции

<!-- example: color-area/minimal-composition.tsx -->
```tsx
import { ColorArea, ColorAreaInput, ColorAreaThumb } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorArea defaultValue='#3b82f6'>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label='Saturation' />
      <ColorAreaInput axis='y' aria-label='Brightness' />
    </ColorArea>
  );
}
```
<!-- /example -->

Со слайдером тона в `ColorPicker`, как нужно большинству пикеров; см. [Базовый](./examples.md#базовый).

## Недопустимые паттерны композиции

### `ColorAreaInput` или `ColorAreaThumb` вне `ColorArea`

Части читают точку и input из области; вне её им нечего читать.

### Два input одной оси

У каждой оси один input. Второй input с `axis='x'` получает то же значение и добавляет лишнюю точку Tab.

### Область без input

Без `ColorAreaInput` область работает только с указателем: пользователи клавиатуры и скринридеров не могут изменить цвет.
