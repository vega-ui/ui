# ColorPicker

## Профиль документа

`advanced interactive`

## Кратко

`ColorPicker` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который хранит один цвет для цветовых частей внутри себя, аналог нативного `<input type="color">`, чей выбор цвета вы собираете сами. `ColorArea`, `ColorSlider`, `ColorSwatchPicker` и `ColorSwatch` внутри него меняют и показывают один и тот же цвет. Значение — `#rrggbb` в нижнем регистре или `color(display-p3 r g b)` с `colorSpace="display-p3"`, как у нативного поля, `#rrggbbaa` с `alpha`, где нативное поле даёт `color(srgb r g b / a)`, а `''` означает «без цвета» и задаётся образцом «без цвета».

## Импорт

```tsx
import { ColorPicker, type ColorPickerProps } from '@vega-ui/react';
```

## Экспортируемые типы

- `ColorPickerProps`

## Минимальная композиция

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

`ColorPicker` не рендерит собственного элемента: `div` вокруг частей — ваша раскладка. Область меняет насыщенность и яркость, слайдер — тон, а образец показывает цвет.

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле, со своей раскладкой, и импортируйте этот компонент везде. `MyColorPicker` передаёт свои пропсы в `ColorPicker`, добавляет слайдер непрозрачности, когда задан `alpha`, а названия полей принимает пропсами. См. [Рецепты компонентов](../../recipes.md).

<!-- example: color-picker/recipe.tsx -->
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
  Text,
  type ColorPickerProps,
} from '@vega-ui/react';
import { useState, type CSSProperties } from 'react';

interface MyColorPickerProps extends ColorPickerProps {
  saturationLabel: string
  brightnessLabel: string
  hueLabel: string
  alphaLabel: string
}

export function MyColorPicker({ saturationLabel, brightnessLabel, hueLabel, alphaLabel, ...props }: MyColorPickerProps) {
  return (
    <ColorPicker {...props}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label={saturationLabel} />
          <ColorAreaInput axis='y' aria-label={brightnessLabel} />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <div style={{ display: 'grid', gap: 'var(--spacing-6)', flex: 1 }}>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={hueLabel} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
            {props.alpha && (
              <ColorSlider channel='alpha'>
                <ColorSliderTrack />
                <SliderThumb>
                  <SliderThumbInput aria-label={alphaLabel} />
                  <ColorSliderThumb />
                </SliderThumb>
              </ColorSlider>
            )}
          </div>
        </div>
      </div>
    </ColorPicker>
  );
}

export default function Recipe() {
  const [color, setColor] = useState('#f59e0b66');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <MyColorPicker
        alpha
        value={color}
        onChangeValue={setColor}
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
        hueLabel='Hue'
        alphaLabel='Opacity'
      />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        Highlight: <code>{color}</code>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `ColorPicker`: общий цвет, его формат и тон, сохраняемый через серый
- Хотя бы одна цветовая часть, которая меняет цвет: `ColorArea`, `ColorSlider` или `ColorSwatchPicker`

## Необязательные части

- `ColorSwatch`: показывает текущий цвет

## Порядок композиции

1. `ColorPicker`
2. Ваша разметка раскладки
3. `ColorArea`
4. `ColorSlider` для каждого канала, который не покрывает область
5. `ColorSwatchPicker` и `ColorSwatch` в любом порядке

## Варианты

- Область со слайдером тона, образцы со слайдером тона или только образцы
- Непрозрачные цвета или полупрозрачные с `alpha` и `ColorSlider channel="alpha"`
- Hex-значения sRGB или значения `color()` в Display P3 с `colorSpace="display-p3"`
- Прямо на странице или в `Popover` за своей кнопкой

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- Части: [ColorArea](../color-area/index.md), [ColorSlider](../color-slider/index.md), [ColorSwatchPicker](../color-swatch-picker/index.md), [ColorSwatch](../color-swatch/index.md)
- Hex-цвет, вводимый в поле формы: [ColorField](../color-field/index.md)

## Пограничные случаи

- Читается любой hex-текст — с `#` и без, короткий и длинный, в верхнем и нижнем регистре — и любой текст `color(srgb …)` или `color(display-p3 …)`; `onChangeValue` сообщает его в формате `value`. Текст, который не является цветом, — чёрный.
- Без `alpha` каждый цвет непрозрачен: `defaultValue='#3b82f680'` показывает и сообщает `#3b82f6`.
- У серого нет тона, а у чёрного нет насыщенности. Пикер сохраняет последние тон и насыщенность, поэтому цвет, сдвинутый на области в чёрный и обратно, возвращается тем же.
- `''` — это «без цвета»: его задаёт `ColorSwatchPickerItem value=''`, а `onChangeValue` сообщает `''`. `ColorSwatch` перечёркнут, а остальные части показывают последний цвет, пока пользователь его не изменит.
- Цвет, взятый с экрана через `EyeDropper` браузера, — непрозрачный hex sRGB: с `alpha` он ставит непрозрачность 100%, а с `colorSpace="display-p3"` переводится в Display P3. См. [Взять цвет с экрана](./patterns.md#взять-цвет-с-экрана).

## Частые ошибки

- Ожидание `<div>` или `name` у `ColorPicker`: он ничего не рендерит и ничего не отправляет. Расставьте части своей разметкой, а цвет отправляйте через свой скрытый input.
- Передача `value` или `onChangeValue` части внутри `ColorPicker`: часть меняет цвет пикера и игнорирует собственные пропсы цвета.
- `ColorSlider channel="alpha"` без `alpha` на корне: цвет остаётся непрозрачным.
- Поля частей без имени.
