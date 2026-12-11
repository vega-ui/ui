# ColorSlider

## Профиль документа

`advanced interactive`

## Кратко

`ColorSlider` — [составной компонент](../../glossary.md#составной-компонент-compound-component), который меняет один канал цвета — тон, насыщенность, яркость, альфу, красный, зелёный или синий — вдоль дорожки, закрашенной градиентом этого канала. Это [`Slider`](../slider/index.md): его бегунок — `SliderThumb` с нативным `<input type="range">`, который сообщает значение канала, а значение самого компонента — строка цвета, `#rrggbb` в нижнем регистре, как у нативного `<input type="color">`. Внутри [`ColorPicker`](../color-picker/index.md) он меняет цвет пикера; сам по себе хранит собственный цвет.

## Импорт

```tsx
import {
  ColorSlider,
  ColorSliderTrack,
  ColorSliderThumb,
  SliderThumb,
  SliderThumbInput,
  type ColorSliderProps,
  type ColorSliderTrackProps,
  type ColorSliderThumbProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `ColorSliderProps`
- `ColorSliderTrackProps`
- `ColorSliderThumbProps`

## Минимальная композиция

<!-- example: color-slider/minimal-composition.tsx -->
```tsx
import { ColorSlider, ColorSliderThumb, ColorSliderTrack, SliderThumb, SliderThumbInput } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSlider channel='hue' defaultValue='#3b82f6' style={{ width: '100%', maxWidth: 320 }}>
      <ColorSliderTrack />
      <SliderThumb>
        <SliderThumbInput aria-label='Hue' />
        <ColorSliderThumb />
      </SliderThumb>
    </ColorSlider>
  );
}
```
<!-- /example -->

`ColorSlider` собирается из частей `Slider`: `ColorSliderTrack` вместо `SliderTrack` и `SliderRange`, и `SliderThumb` с `SliderThumbInput` и `ColorSliderThumb` вместо `SliderThumbIndicator`. `channel` выбирает, что меняет слайдер; `min`, `max` и `step` берутся из канала.

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле и импортируйте этот компонент везде. `MyColorSlider` передаёт свои пропсы в `ColorSlider`, включая `channel`, `name` и пропсы цвета, а свой `id` — в range-input для `Label`. См. [Рецепты компонентов](../../recipes.md).

<!-- example: color-slider/recipe.tsx -->
```tsx
import {
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  Label,
  SliderThumb,
  SliderThumbInput,
  type ColorSliderProps,
} from '@vega-ui/react';
import { useId } from 'react';

export function MyColorSlider({ id, ...props }: ColorSliderProps) {
  return (
    <ColorSlider {...props}>
      <ColorSliderTrack />
      <SliderThumb>
        <SliderThumbInput id={id} />
        <ColorSliderThumb />
      </SliderThumb>
    </ColorSlider>
  );
}

export default function Recipe() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-5)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Accent hue</Label>
      <MyColorSlider id={id} channel='hue' defaultValue='#5856d6' />
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `ColorSlider`: корень, канал и цвет, который он меняет
- `SliderThumb`: бегунок
- `SliderThumbInput`: нативный range-input бегунка, названный через `aria-label` или `Label`

## Необязательные части

- `ColorSliderTrack`: дорожка, закрашенная градиентом канала
- `ColorSliderThumb`: видимый бегунок, залитый текущим цветом; без него бегунок невидим

## Порядок композиции

1. `ColorPicker`, когда цвет общий у нескольких частей
2. `ColorSlider`
3. `ColorSliderTrack`
4. `SliderThumb` с `SliderThumbInput` и `ColorSliderThumb` внутри

## Варианты

- Канал: `hue`, `saturation`, `brightness`, `alpha`, `red`, `green`, `blue`
- Внутри `ColorPicker` или отдельно с `value` или `defaultValue`
- Размер: `sm`, `md`, `lg`
- Ориентация: `horizontal` или `vertical`
- Цветовое пространство: hex-значения sRGB или Display P3 с `colorSpace="display-p3"`

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- [Slider](../slider/index.md): части, клавиатура и поведение в формах, которые он наследует
- [Ввод цвета](../../families/color-inputs.md): выбор между компонентами цвета

## Пограничные случаи

- Тон идёт от `0` до `360`: оба конца — один и тот же красный, поэтому `End` на слайдере тона всё равно показывает красный.
- У серого нет собственного тона: слайдер тона двигает бегунок, а значение остаётся тем же серым; на чёрном так же ведёт себя слайдер насыщенности. Цвет запоминает этот тон и насыщенность и показывает их снова, когда к нему возвращаются насыщенность и яркость.
- `channel="alpha"` требует `alpha` на `ColorPicker` или на отдельном слайдере: без него каждый цвет непрозрачен, и слайдер остаётся на `100`.
- Внутри `ColorPicker` пропсы слайдера `value`, `defaultValue`, `onChangeValue`, `alpha` и `colorSpace` игнорируются: цвет хранит пикер.

## Частые ошибки

- `SliderThumbInput` без имени: слайдер озвучивается голым числом.
- Передача `min`, `max` или `step`: они берутся из канала.
- Ожидание, что нативный input и форма передают цвет: input передаёт число канала, `217` или `50`; строка цвета приходит из `onChangeValue`.
- Композиция с `SliderRange` или `SliderThumbIndicator`: цветной слайдер рисуют `ColorSliderTrack` и `ColorSliderThumb`.
