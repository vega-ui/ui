# ColorField: анатомия

## Обзор

`ColorField` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который под одним корнем согласует ввод hex, необязательный поповер с цветовыми частями и общий цвет.

## Обязательные части

### `ColorField`

Обязательная. Владеет цветом, его форматом и `alpha` и служит `ColorPicker` для цветовых частей внутри. Рендерит `TextField`, поэтому `size` и другие пропсы поля передаются сюда.

### `ColorFieldInput`

Обязательная. Текстовое поле hex-цвета с маской.

## Необязательные части

### `ColorFieldTrigger`

Необязательная кнопка, открывающая поповер с пикером. Рендерит прозрачную `Button` с `aria-haspopup="dialog"` без собственного содержимого: передайте `ColorSwatch` или иконку как children вместе с `square` и `aria-label` либо текст вроде «Выбрать цвет». Поместите её в `PopoverTrigger asChild` перед input: сначала читается образец, за ним его код.

### Поповер с цветовыми частями

Поповер — это `Popover` с `PopoverContent role='dialog'`, названным через `aria-label`; `placement='bottom-start'` открывает его под образцом. Любая цветовая часть внутри выбирает цвет поля: `ColorArea` со `ColorSlider` тона, `ColorSlider` непрозрачности с `alpha` или `ColorSwatchPicker` с пресетами, в том числе с образцом `value=''`, который очищает поле. Раскладку собирайте своей разметкой.

### `ColorSwatch`

Необязательная. В любом месте поля показывает цвет: в триггере или перед input в поле без пикера.

## Порядок композиции

1. `ColorField`
2. `Popover` с `PopoverContent role='dialog'` перед input
3. `PopoverTrigger asChild` с `ColorFieldTrigger` и `ColorSwatch`
4. `PopoverContent`
5. Цветовые части: `ColorArea`, `ColorSlider`, `ColorSwatchPicker`
6. `ColorFieldInput`

## Допустимые паттерны композиции

<!-- example: color-field/minimal-composition.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorField defaultValue='#3b82f6' style={{ width: '100%', maxWidth: 240 }}>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label='Choose brand color'>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Choose brand color'>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
            <ColorArea style={{ width: '100%' }}>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label='Saturation' />
              <ColorAreaInput axis='y' aria-label='Brightness' />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label='Hue' />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          </div>
        </PopoverContent>
      </Popover>
      <ColorFieldInput aria-label='Brand color' placeholder='#rrggbb' />
    </ColorField>
  );
}
```
<!-- /example -->

Один input или input с `ColorSwatch` без поповера — тоже допустимые композиции; см. [Пограничный случай](./examples.md#пограничный-случай).

## Недопустимые паттерны композиции

### `ColorFieldInput` вне `ColorField`

У input нет состояния цвета и маски, из которых он читает.

### `ColorPicker` внутри поля

Части внутри вложенного `ColorPicker` редактируют его, поэтому их выбор не доходит до поля. Помещайте части прямо в поповер.

### Триггер без поповера

`ColorFieldTrigger` без `Popover` и цветовых частей обещает выбор, которого нет.
