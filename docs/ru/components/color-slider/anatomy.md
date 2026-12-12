# ColorSlider: анатомия

## Обзор

`ColorSlider` — это `Slider`, у которого вместо числа цвет. Корень читает из цвета один канал в единицах этого канала и передаёт его в `Slider` как значение; изменение бегунка записывает канал обратно в цвет. `ColorSliderTrack` рисует градиент канала, а `ColorSliderThumb` — текущий цвет.

## Обязательные части

### `ColorSlider`

Обязательная. Хранит канал и цвет: цвет окружающего `ColorPicker` или собственный цвет из `value` или `defaultValue`. Рендерит `Slider`, поэтому `size`, `orientation`, `disabled`, `name` и атрибуты `<div>` передаются сюда.

### `SliderThumb`

Обязательная. Бегунок единственного значения. У цветного слайдера один бегунок: оставьте `index` равным `0`.

### `SliderThumbInput`

Обязательная, прямой потомок `SliderThumb`. Нативный `<input type="range">` с `min`, `max` и `step` канала: принимает фокус, клавиши и указатель, сообщает канал ассистивным технологиям и отправляет его под своим `name`.

## Необязательные части

### `ColorSliderTrack`

Дорожка, закрашенная градиентом канала от его минимума до максимума поверх шахматки, которая просвечивает сквозь полупрозрачный цвет. Тон проходит весь спектр; остальные каналы меняют только себя, поэтому дорожка яркости идёт от чёрного до текущего цвета на полной яркости. Без неё бегунок работает над невидимой дорожкой.

### `ColorSliderThumb`

Видимый бегунок, прямой потомок `SliderThumb`, залитый текущим цветом и обведённый цветом фона. Это `SliderThumbIndicator`, поэтому он `aria-hidden`, пропускает указатель к input и следует его состояниям наведения, нажатия, фокуса и отключения.

## Порядок композиции

1. `ColorSlider`
2. `ColorSliderTrack`
3. `SliderThumb`
   1. `SliderThumbInput`
   2. `ColorSliderThumb`

## Допустимые паттерны композиции

<!-- example: color-slider/hue-and-opacity-of-a-highlight.tsx -->
```tsx
import { CSSProperties } from 'react';
import {
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const squareSwatch = { '--color-swatch-br-ratio': 0.25 } as CSSProperties;

export default function HueAndOpacityOfAHighlight() {
  return (
    <ColorPicker defaultValue='#ffcc0080' alpha>
      <div style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 320 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch style={squareSwatch} size='lg' />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Text style={{ fontWeight: 600 }}>Highlight</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Marks search matches in documents.</Text>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-hue'>Hue</Label>
          <ColorSlider channel='hue'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-opacity'>Opacity</Label>
          <ColorSlider channel='alpha'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-opacity' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

Один слайдер с `value` или `defaultValue` — тоже допустимая композиция, например для прозрачности оверлея; см. [Контролируемый/с состоянием](./examples.md#контролируемыйс-состоянием).

## Недопустимые паттерны композиции

### Несколько бегунков

Цветной слайдер меняет один канал одного цвета. Второму `SliderThumb` с `index={1}` нечего читать.

### `SliderRange` или `SliderThumbIndicator` внутри `ColorSlider`

`SliderRange` закрашивает градиент основным цветом, а `SliderThumbIndicator` рисует обычный бегунок вместо цвета. Используйте `ColorSliderTrack` и `ColorSliderThumb`.

### `channel="alpha"` без `alpha`

У цвета нет альфа-канала, который можно менять: слайдер остаётся на `100`. Задайте `alpha` на `ColorPicker` или на слайдере, если он один.

### Вертикальный слайдер без высоты

Элемент рендерится, но дорожка схлопывается. Задайте вертикальному слайдеру высоту или растяните его во flex-строке.
