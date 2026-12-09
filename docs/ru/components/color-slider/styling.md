# ColorSlider: стилизация

## Обзор

`ColorSlider` сохраняет контракт стилизации [`Slider`](../slider/styling.md): `size` задаёт `--slider-size`, а размер бегунка и состояния наведения, нажатия, фокуса и отключения работают так же. Корень задаёт градиент и цвет переменными, `ColorSliderTrack` рисует градиент поверх шахматки, а `ColorSliderThumb` заливает бегунок цветом.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--slider-size` | дорожка, бегунок | Базовый масштаб, толщина дорожки; задаётся через `size`. |
| `--slider-thumb-size` | корень, бегунок | Размер бегунка, по умолчанию `--slider-size * 3`; также толщина корня. |
| `--slider-br-ratio` | `ColorSliderTrack` | Коэффициент скругления дорожки. |
| `--slider-thumb-bw-ratio` | `ColorSliderThumb` | Ширина кольца вокруг цвета относительно размера бегунка, `0.15`. |
| `--slider-thumb-border-color` | `ColorSliderThumb` | Цвет кольца: `--color-white` в покое, при наведении и нажатии, с внешней линией `--separator-non-opaque`, которая оставляет бегунок заметным на любом цвете. |
| `--color-slider-checker` | `ColorSliderTrack` | Цвет тёмных клеток шахматки, `--fills-secondary`. |
| `--focus-color` | фокус бегунка | Обводка фокуса. |

## Переменные частей

### Корень

`ColorSlider` задаёт `--color-slider-stops` — точки градиента канала — и `--color-slider-color` — текущий цвет. Обе меняются вместе с цветом; читайте их в своих частях, но не задавайте. У корня также есть `data-channel` с его `channel`, чтобы стилизовать слайдер одного канала.

### Дорожка

`ColorSliderTrack` рисует `linear-gradient(var(--color-slider-direction), var(--color-slider-stops))` поверх шахматки с внутренней линией 1px цвета `--separator-non-opaque`. `--color-slider-direction` — `to right`, `to left` в горизонтальном слайдере в RTL и `to top` в вертикальном, поэтому градиент всегда идёт от минимума к максимуму канала.

### Бегунок

`ColorSliderThumb` рисует `--color-slider-color` поверх `--color-white`, поэтому полупрозрачный цвет выглядит одинаково в обеих темах, без шахматки. Это `SliderThumbIndicator`: меняйте его размер через `--slider-thumb-size`, а не `width` и `height`.

## Взаимодействие состояний и вариантов

- `size` задаёт `--slider-size`, как у `Slider`.
- `disabled` делает слайдер серым через `filter: grayscale(1)` и приглушает его через `--disabled-opacity`, как любой `Slider`, — так же выглядит отключённая `ColorArea`.
- `orientation='vertical'` разворачивает градиент снизу вверх.

## Примеры

`size='lg'` даёт толстую дорожку профессионального пикера, как в разделе [Раскладка/оверлей](./examples.md#раскладкаоверлей). Чтобы шахматка была ближе к странице, задайте `--color-slider-checker` на дорожке:

```tsx
import { CSSProperties } from 'react';
import { ColorSliderTrack } from '@vega-ui/react';

const checker = { '--color-slider-checker': 'var(--fills-tertiary)' } as CSSProperties;

<ColorSliderTrack style={checker} />;
```

## Не переопределяйте

- Не задавайте `background` у `ColorSliderTrack`: это градиент канала.
- Не задавайте `--color-slider-stops` и `--color-slider-color`: корень переписывает их при каждом изменении.
- Не скрывайте кольцо `ColorSliderThumb`: без него бегунок на похожем цвете исчезает.
