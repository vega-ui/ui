# ColorField

## Профиль документа

`advanced interactive`

## Кратко

`ColorField` — [составной компонент](../../glossary.md#составной-компонент-compound-component) для одного цвета в форме, аналог нативного `<input type="color">`, в который можно ещё и вводить: текстовое поле с маской для hex-цвета и необязательный поповер с пикером. Его значение — `#rrggbb` в нижнем регистре, как у нативного поля, или `#rrggbbaa` с `alpha`, где нативное поле даёт `color(srgb r g b / a)`, так что значение всегда совпадает с введённым текстом. Для цветовых частей внутри он также служит [`ColorPicker`](../color-picker/index.md): `ColorSwatch` в триггере показывает цвет, а `ColorArea`, `ColorSlider` или `ColorSwatchPicker` в поповере выбирают его.

## Импорт

```tsx
import {
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  type ColorFieldProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `ColorFieldProps`
- `ColorFieldInputProps`
- `ColorFieldTriggerProps`

## Минимальная композиция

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

`ColorFieldTrigger` — это `PopoverTrigger` поповера, содержимое которого — диалог с цветовыми частями. Частям не нужен собственный `ColorPicker`: поле и есть их пикер, поэтому выбор записывает hex в input.

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле и импортируйте этот компонент везде. `MyColorField` передаёт свои пропсы в `ColorField`, свои `id`, `name` и `placeholder` — в input, а названия пикера и его каналов принимает пропсами. См. [Рецепты компонентов](../../recipes.md).

<!-- example: color-field/recipe.tsx -->
```tsx
import { useId } from 'react';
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
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  type ColorFieldProps,
} from '@vega-ui/react';

interface MyColorFieldProps extends ColorFieldProps {
  name?: string
  placeholder?: string
  pickerLabel: string
  saturationLabel: string
  brightnessLabel: string
  hueLabel: string
}

export function MyColorField({ id, name, placeholder, pickerLabel, saturationLabel, brightnessLabel, hueLabel, ...props }: MyColorFieldProps) {
  return (
    <ColorField {...props}>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label={pickerLabel}>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label={pickerLabel}>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
            <ColorArea style={{ width: '100%' }}>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label={saturationLabel} />
              <ColorAreaInput axis='y' aria-label={brightnessLabel} />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={hueLabel} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          </div>
        </PopoverContent>
      </Popover>
      <ColorFieldInput id={id} name={name} placeholder={placeholder} />
    </ColorField>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 240 }}>
      <Label htmlFor={id}>Link color</Label>
      <MyColorField
        id={id}
        name='linkColor'
        defaultValue='#0a84ff'
        placeholder='#rrggbb'
        pickerLabel='Choose link color'
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
        hueLabel='Hue'
      />
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `ColorField`: корневое состояние, цвет и его формат
- `ColorFieldInput`: ввод hex

## Необязательные части

- `ColorFieldTrigger`: кнопка, открывающая поповер с пикером
- `ColorSwatch`: цвет в триггере или рядом с input
- `ColorArea`, `ColorSlider`, `ColorSwatchPicker`: цветовые части в поповере, которые выбирают цвет; `ColorSwatchPickerItem value=''` очищает поле

## Порядок композиции

1. `ColorField`
2. `Popover` с `PopoverContent role='dialog'` перед input: сначала читается образец, за ним его код
3. `PopoverTrigger asChild` с `ColorFieldTrigger` и `ColorSwatch`
4. `PopoverContent` с цветовыми частями
5. `ColorFieldInput`

## Варианты

- Только input, input с `ColorSwatch` или input с поповером пикера
- Пикер из `ColorArea` и `ColorSlider` тона, из пресетов в `ColorSwatchPicker` или из обоих
- Непрозрачный `#rrggbb` или `#rrggbbaa` с `alpha` и `ColorSlider` непрозрачности
- Размеры `sm`, `md` и `lg` через `size`; триггер следует размеру поля

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- [ColorArea](../color-area/index.md), [ColorSlider](../color-slider/index.md), [ColorSwatch](../color-swatch/index.md), [ColorSwatchPicker](../color-swatch-picker/index.md)

## Пограничные случаи

- Пока введённый текст не является полным цветом, значение — `''`, образец перечёркнут как «без цвета», а input невалиден как несовпадение формата.
- Короткий `#f80` разворачивается в `#ff8800`, когда фокус уходит из input; до этого он неполон.
- С `alpha` шесть цифр означают непрозрачный цвет: ввод `#ff8000` сообщает `#ff8000ff`.
- `defaultValue` и `value` читают любой цвет CSS в любом регистре: `#ABCDEF` показывается как `#abcdef`, `red` — как `#ff0000`, а значение `oklch()` или `color(display-p3 …)` переводится в hex sRGB с обрезкой по его охвату.

## Частые ошибки

- Ожидание, что короткий `#f80` станет значением до ухода фокуса из input.
- Обёртка частей поповера в собственный `ColorPicker`: они будут редактировать его, а не поле.
- Триггер, диалог поповера или input каналов без имени.
- Ожидание `onChangeValue` на каждое нажатие клавиши: он сообщает цвет, когда текст становится полным цветом, и `''`, когда правка его ломает.
