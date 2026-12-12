# ColorArea

## Профиль документа

`advanced interactive`

## Кратко

`ColorArea` — [составной компонент](../../glossary.md#составной-компонент-compound-component) для насыщенности и яркости цвета в квадрате его тона: насыщенность растёт по горизонтали, яркость — вверх. Нажатие или перетаскивание переносит цвет в точку, а два визуально скрытых нативных input типа range, по одному на ось, принимают фокус и клавиши. Внутри [`ColorPicker`](../color-picker/index.md) область меняет цвет пикера; сама по себе хранит цвет, как нативный `<input type="color">`, — `#rrggbb` в нижнем регистре.

## Импорт

```tsx
import {
  ColorArea,
  ColorAreaThumb,
  ColorAreaInput,
  type ColorAreaProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `ColorAreaProps`
- `ColorAreaThumbProps`
- `ColorAreaInputProps`

## Минимальная композиция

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

Два `ColorAreaInput` — это элементы управления: `axis='x'` меняет насыщенность, `axis='y'` — яркость. Назовите каждый через `aria-label`; область не называет их сама. `ColorAreaThumb` рисует точку и показывает кольцо фокуса обоих input.

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле и импортируйте этот компонент везде. `MyColorArea` передаёт свои пропсы в `ColorArea`, а названия двух input принимает пропсами. См. [Рецепты компонентов](../../recipes.md).

<!-- example: color-area/recipe.tsx -->
```tsx
import { ColorArea, ColorAreaInput, ColorAreaThumb, Text, type ColorAreaProps } from '@vega-ui/react';

interface MyColorAreaProps extends ColorAreaProps {
  saturationLabel: string
  brightnessLabel: string
}

export function MyColorArea({ saturationLabel, brightnessLabel, ...props }: MyColorAreaProps) {
  return (
    <ColorArea {...props}>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label={saturationLabel} />
      <ColorAreaInput axis='y' aria-label={brightnessLabel} />
    </ColorArea>
  );
}

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', justifyItems: 'start' }}>
      <Text id='highlight-shade' textStyle='label' style={{ fontWeight: 600 }}>Highlight shade</Text>
      <MyColorArea
        role='group'
        aria-labelledby='highlight-shade'
        defaultValue='#f59e0b'
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
      />
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `ColorArea`: квадрат тона, цвет и указатель
- `ColorAreaInput axis='x'`: input насыщенности
- `ColorAreaInput axis='y'`: input яркости
- `ColorAreaThumb`: точка цвета и кольцо фокуса

## Необязательные части

- `ColorPicker` вокруг области, чтобы разделить цвет с `ColorSlider` тона, `ColorSwatch` и другими цветовыми частями

## Порядок композиции

1. `ColorPicker`, когда цвет разделяют другие части
2. `ColorArea`
3. `ColorAreaThumb`
4. `ColorAreaInput axis='x'`
5. `ColorAreaInput axis='y'`

## Варианты

- Внутри `ColorPicker` рядом с `ColorSlider` тона, либо сама по себе с `value`, `defaultValue` и `onChangeValue`
- Непрозрачные цвета или цвета с альфа-каналом через `alpha`: область сохраняет его, меняя насыщенность и яркость
- Значения hex в sRGB или `color(display-p3 …)` с `colorSpace="display-p3"`
- Любой размер через `--color-area-size` или `width`; область остаётся квадратной

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)
- [ColorPicker](../color-picker/index.md), [ColorSlider](../color-slider/index.md), [ColorField](../color-field/index.md)

## Пограничные случаи

- Внутри `ColorPicker` область редактирует цвет пикера, а её собственные `value`, `defaultValue`, `onChangeValue`, `alpha` и `colorSpace` не используются.
- Input хранят целые проценты от `0` до `100`. Изменение одной оси округляет до целого процента и другую, поэтому `#3b82f6` становится `#3880f5`, а не просто более насыщенным `#3b82f6`.
- Квадрат показывает тон цвета. У серого, белого и чёрного тона нет, поэтому область, которая начинается с такого цвета, показывает красный; цвет, ставший серым или чёрным во время правки, сохраняет последний тон.
- В раскладке справа налево насыщенность растёт влево — и для указателя, и для стрелок.

## Частые ошибки

- Два input без `aria-label`: они визуально скрыты, и имя — всё, что получает скринридер.
- Отсутствие `ColorAreaThumb`: input скрыты, поэтому бегунок — единственное видимое кольцо фокуса.
- `value` на области внутри `ColorPicker`: задавайте его на пикере.
- Ожидание, что область меняет тон: сочетайте её с `ColorSlider` тона в `ColorPicker`.
