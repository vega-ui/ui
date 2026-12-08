# ColorPicker: анатомия

## Обзор

`ColorPicker` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который согласует цветовые части внутри себя через один общий цвет. Он не рендерит элемента, поэтому раскладка вокруг частей — ваша.

## Обязательные части

### `ColorPicker`

Обязательный. Владеет цветом, его форматом (`alpha` и `colorSpace`), а также тоном и насыщенностью, которые теряют серый и чёрный. Читает `value` или `defaultValue` и сообщает изменения через `onChangeValue`.

### Цветовая часть

Хотя бы одна часть, которая меняет цвет:

- `ColorArea`: насыщенность по горизонтали и яркость по вертикали в квадрате тона.
- `ColorSlider`: один канал — `hue` или `alpha`.
- `ColorSwatchPicker`: палитра готовых цветов.

Каждая из них работает и сама по себе, вне `ColorPicker`, с теми же пропсами `value`, `defaultValue`, `onChangeValue`, `alpha` и `colorSpace`.

## Необязательные части

### `ColorSwatch`

Необязательный образец, который показывает цвет. Без собственного `color` он показывает цвет окружающего `ColorPicker` и перечёркнут, пока значение — `''`. См. [ColorSwatch](../color-swatch/index.md).

## Порядок композиции

1. `ColorPicker`
2. Ваша разметка раскладки
3. `ColorArea`
4. `ColorSlider` для каждого оставшегося канала
5. `ColorSwatchPicker` и `ColorSwatch`

## Допустимые паттерны композиции

<!-- example: color-picker/minimal-composition.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorPicker defaultValue='#3b82f6'>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='sm' />
          <ColorSlider channel='hue' style={{ flex: 1 }}>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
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

Один слайдер тона, образцы со слайдером тона или `Popover` с частями за своим триггером — тоже допустимые композиции; см. [Примеры](./examples.md).

## Недопустимые паттерны композиции

### Цветовая часть со своим `value` внутри `ColorPicker`

Внутри `ColorPicker` часть меняет цвет пикера; её собственные `value`, `defaultValue`, `onChangeValue`, `alpha` и `colorSpace` игнорируются. Задавайте их на корне.

### `ColorSwatchPicker` с `multiple` внутри `ColorPicker`

`ColorSwatchPicker multiple` выбирает несколько цветов и не связан с пикером. Чтобы задавать цвет, используйте одиночный выбор.

### Два `ColorPicker` для одного цвета

Вложенные пикеры хранят каждый свой цвет, и каждая часть следует ближайшему. Держите все части одного цвета под одним корнем.
