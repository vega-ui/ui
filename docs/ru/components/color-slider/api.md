# ColorSlider: API

## Пропсы корня

<!-- AUTO-GENERATED:ROOT_API:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `channel` | `ColorChannel` | — | Да | Канал, который меняет слайдер: `hue` в градусах, `saturation`, `brightness` и `alpha` в процентах, `red`, `green` и `blue` от `0` до `255`. Нативный input сообщает канал в этих единицах. |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref на корневой элемент. |
| `disabled` | `boolean` | — | Нет | Отключает все бегунки. |
| `size` | `SliderSize` | — | Нет | Визуальный размер слайдера. |
| `orientation` | `SliderOrientation` | — | Нет | `'horizontal'` (по умолчанию) или `'vertical'`, который растёт снизу. |
| `name` | `string` | — | Нет | Имя поля формы для бегунков, если бегунок не задаёт собственное. |
| `value` | `string` | — | Нет | Контролируемый цвет: `#rrggbb` в нижнем регистре, как у нативного `<input type="color">`; `#rrggbbaa` с `alpha`, где нативное поле даёт `color(srgb r g b / a)`; или `color(display-p3 r g b)` с `colorSpace="display-p3"`; `''` — «без цвета». Игнорируется внутри `ColorPicker` или `ColorField`, чей цвет меняет часть. |
| `defaultValue` | `string` | `"#000000"` | Нет | Начальный цвет для неконтролируемого использования, в любом формате `value`. Игнорируется внутри `ColorPicker` или `ColorField`. |
| `onChangeValue` | `(value: string) => void` | — | Нет | Вызывается с цветом в формате `value`, когда его меняет часть. Внутри `ColorPicker` или `ColorField` используйте их `onChangeValue`. |
| `alpha` | `boolean` | `false` | Нет | Есть ли у цвета альфа-канал, как атрибут `alpha` нативного поля цвета. Игнорируется внутри `ColorPicker` или `ColorField`. |
| `colorSpace` | `ColorInputSpace` | `"limited-srgb"` | Нет | Цветовое пространство значения и каналов, как атрибут `colorspace` нативного поля цвета. Игнорируется внутри `ColorPicker` или `ColorField`. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Дочерние части

- `ColorSliderTrack`: дорожка, закрашенная градиентом канала, — `SliderTrack`.
- `ColorSliderThumb`: видимый бегунок, залитый текущим цветом, — `SliderThumbIndicator`.
- `SliderThumb` и `SliderThumbInput` берутся из [`Slider`](../slider/api.md#дочерние-части) без изменений.

### `ColorSliderTrack`

<!-- AUTO-GENERATED:PART_API:ColorSliderTrack:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref на элемент дорожки. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:PART_API:ColorSliderTrack:end -->

### `ColorSliderThumb`

<!-- AUTO-GENERATED:PART_API:ColorSliderThumb:start -->
| Проп | Тип | По умолчанию | Обязательный | Описание |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | Нет | Ref на элемент индикатора. |

Также принимает все атрибуты `<div>`.
<!-- AUTO-GENERATED:PART_API:ColorSliderThumb:end -->

## Типы

- `ColorSliderProps`
- `ColorSliderTrackProps`
- `ColorSliderThumbProps`

## Модель состояния

- Значение — строка цвета: `#rrggbb` в нижнем регистре или `color(display-p3 r g b)` с `colorSpace="display-p3"`, как у нативного `<input type="color">`, или `#rrggbbaa` с `alpha`, где нативное поле даёт `color(srgb r g b / a)`. Читается любой цвет CSS, например `red` или `oklch()`; текст, который не является цветом, — чёрный, как у пустого нативного поля цвета.
- Внутри `ColorPicker` слайдер меняет цвет пикера, и все остальные части следуют за ним. Его собственные `value`, `defaultValue`, `onChangeValue`, `alpha` и `colorSpace` там игнорируются.
- Сам по себе слайдер хранит цвет: `value` с `onChangeValue` для контролируемого цвета, `defaultValue` для неконтролируемого, по умолчанию `#000000`.
- `channel` задаёт диапазон нативного input: тон от `0` до `360` градусов, насыщенность, яркость и альфа от `0` до `100` процентов, красный, зелёный и синий от `0` до `255`, везде с шагом `1`. Красный, зелёный и синий — компоненты цветового пространства: sRGB или Display P3 с `colorSpace="display-p3"`.
- Изменение бегунка меняет только его канал и вызывает `onChangeValue` со всем цветом. Тон, насыщенность и яркость хранятся точно, пока значение их ещё показывает, поэтому серый сохраняет тон, а чёрный — насыщенность: слайдер, сдвинутый в чёрный и обратно, возвращает тот же цвет.
- Нативный input передаёт канал, а не цвет: `name` на корне или на `SliderThumbInput` отправляет `217` или `50`. Цвет отправляйте через свой скрытый input из `onChangeValue`.
- Слайдер всегда управляется своим цветом, поэтому сброс формы его не двигает. Восстанавливайте цвет сами в `onReset`, как в разделе [Форма/интеграция](./examples.md#формаинтеграция).

<!-- example: color-slider/overlay-opacity.tsx -->
```tsx
import { useState } from 'react';
import {
  Button,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const PRESETS = [
  { label: 'Light', value: '#0f172a33' },
  { label: 'Medium', value: '#0f172a80' },
  { label: 'Dark', value: '#0f172acc' },
];

const opacityOf = (color: string) => Math.round((parseInt(color.slice(7, 9) || 'ff', 16) / 255) * 100);

export default function OverlayOpacity() {
  const [scrim, setScrim] = useState('#0f172a80');
  const opacity = opacityOf(scrim);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
      <div
        aria-hidden
        style={{
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          height: 112,
          borderRadius: 'var(--radius-4)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, var(--color-primary-300), var(--color-primary-600))',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: scrim }} />
        <div style={{ position: 'relative', padding: 'var(--spacing-4) var(--spacing-8)', borderRadius: 'var(--radius-3)', background: 'var(--background-color)' }}>
          <Text textStyle='label' style={{ fontWeight: 600 }}>Dialog</Text>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--spacing-6)' }}>
          <Label htmlFor='overlay-opacity'>Overlay opacity</Label>
          <Text textStyle='body' aria-hidden style={{ fontVariantNumeric: 'tabular-nums' }}>{opacity}%</Text>
        </div>
        <ColorSlider channel='alpha' alpha value={scrim} onChangeValue={setScrim}>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput id='overlay-opacity' aria-valuetext={`${opacity}%`} />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      </div>
      <div role='group' aria-label='Overlay presets' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        {PRESETS.map((preset) => (
          <Button key={preset.label} size='sm' variant='secondary' appearance='ghost' onClick={() => setScrim(preset.value)}>{preset.label}</Button>
        ))}
      </div>
    </div>
  );
}
```
<!-- /example -->
