# ColorSwatchPicker: анатомия

## Обзор

`ColorSwatchPicker` — [составной компонент](../../glossary.md#составной-компонент-compound-component): элемент группы, который хранит выбранный цвет, и нативное поле для каждого образца.

## Обязательные части

### `ColorSwatchPicker`

Обязателен. `<div>` с `role="radiogroup"`, а с `multiple` — с `role="group"`. Владеет выбранным цветом, `name`, `required`, `disabled` и `size` образцов и раскладывает образцы в переносимую строку. Назовите его через `aria-label` или `aria-labelledby`.

### `ColorSwatchPickerItem`

Обязателен, по одному на цвет. Нативный `<input type="radio">`, а с `multiple` — `type="checkbox"`, нарисованный цветом своего `value` с кольцом, когда отмечен, или перечёркнутый для `value=''` — «без цвета». Больше ничего не рендерит: ни подписи, ни иконки. Дайте ему `aria-label` с названием цвета.

## Необязательные части

Нет. Видимая подпись группы — ваш собственный элемент, связанный через `aria-labelledby`, а названия цветов живут в `aria-label`.

## Порядок композиции

1. `ColorSwatchPicker`
2. `ColorSwatchPickerItem`, по одному на цвет

## Допустимые паттерны композиции

<!-- example: color-swatch-picker/minimal-composition.tsx -->
```tsx
import { ColorSwatchPicker, ColorSwatchPickerItem } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSwatchPicker aria-label='Accent color' name='accent' defaultValue='#007aff'>
      <ColorSwatchPickerItem value='#ff3b30' aria-label='Red' />
      <ColorSwatchPickerItem value='#ff9500' aria-label='Orange' />
      <ColorSwatchPickerItem value='#34c759' aria-label='Green' />
      <ColorSwatchPickerItem value='#007aff' aria-label='Blue' />
      <ColorSwatchPickerItem value='#af52de' aria-label='Purple' />
    </ColorSwatchPicker>
  );
}
```
<!-- /example -->

`ColorSwatchPicker` внутри `ColorPicker` рядом с `ColorArea` или `ColorSlider` — тоже допустимая композиция: образцы становятся пресетами пикера; см. [Контролируемый/с состоянием](./examples.md#контролируемыйс-состоянием).

## Недопустимые паттерны композиции

### `ColorSwatchPickerItem` вне `ColorSwatchPicker`

Образцу неоткуда прочитать `name`, размер и выбранное состояние, поэтому это голое поле, которое никто не слушает.

### Другие элементы между образцами

Стрелки переходят только между радиокнопками с одним `name`, а роль группы обещает только образцы. Кнопки вроде «Свой цвет…» ставьте рядом с пикером, а не внутрь.

### Подписи вокруг образцов

`ColorSwatchPickerItem` — это само поле; если обернуть его в `<label>` с текстом, появится видимое имя, которого раскладка образцов не ожидает. Называйте образец через `aria-label`.
