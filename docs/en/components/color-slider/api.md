# ColorSlider API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `channel` | `ColorChannel` | — | Yes | The channel the slider changes: `hue` in degrees, `saturation`, `brightness` and `alpha` in percent, `red`, `green` and `blue` from `0` to `255`. The native input reports the channel in these units. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the root element. |
| `disabled` | `boolean` | — | No | Disables all thumbs. |
| `size` | `SliderSize` | — | No | Visual size of the slider. |
| `orientation` | `SliderOrientation` | — | No | `'horizontal'` (default) or `'vertical'`, which grows from the bottom. |
| `name` | `string` | — | No | Form field name of the thumbs, unless a thumb sets its own. |
| `value` | `string` | — | No | Controlled color: a lowercase `#rrggbb`, like a native `<input type="color">`; `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`; or `color(display-p3 r g b)` with `colorSpace="display-p3"`; `''` for no color. Ignored inside a `ColorPicker` or `ColorField`, whose color the part changes. |
| `defaultValue` | `string` | `"#000000"` | No | Initial color for uncontrolled usage, in any format of `value`. Ignored inside a `ColorPicker` or `ColorField`. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the color in the format of `value` when the part changes it. Inside a `ColorPicker` or `ColorField` use their `onChangeValue`. |
| `alpha` | `boolean` | `false` | No | Whether the color has an alpha channel, like the `alpha` attribute of a native color input. Ignored inside a `ColorPicker` or `ColorField`. |
| `colorSpace` | `ColorInputSpace` | `"limited-srgb"` | No | Color space of the value and of the channels, like the `colorspace` attribute of a native color input. Ignored inside a `ColorPicker` or `ColorField`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `ColorSliderTrack`: the track painted with the gradient of the channel, a `SliderTrack`.
- `ColorSliderThumb`: the visual handle filled with the current color, a `SliderThumbIndicator`.
- `SliderThumb` and `SliderThumbInput` come from [`Slider`](../slider/api.md#child-parts) unchanged.

### `ColorSliderTrack`

<!-- AUTO-GENERATED:PART_API:ColorSliderTrack:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the track element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorSliderTrack:end -->

### `ColorSliderThumb`

<!-- AUTO-GENERATED:PART_API:ColorSliderThumb:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the indicator element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorSliderThumb:end -->

## Types

- `ColorSliderProps`
- `ColorSliderTrackProps`
- `ColorSliderThumbProps`

## State Model

- The value is a color string: a lowercase `#rrggbb` or `color(display-p3 r g b)` with `colorSpace="display-p3"`, like a native `<input type="color">`, or `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`. Any CSS color is read, like `red` or `oklch()`; a text that is not a color is black, like an empty native color input.
- Inside a `ColorPicker` the slider changes the color of the picker, and every other part follows it. Its own `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` are ignored there.
- On its own the slider holds a color: `value` with `onChangeValue` for a controlled color, `defaultValue` for an uncontrolled one, `#000000` by default.
- `channel` sets the range of the native input: the hue from `0` to `360` degrees, the saturation, brightness and alpha from `0` to `100` percent, the red, green and blue from `0` to `255`, all with a step of `1`. Red, green and blue are the components of the color space: sRGB, or Display P3 with `colorSpace="display-p3"`.
- A change of the thumb changes only its channel and calls `onChangeValue` with the whole color. Hue, saturation and brightness are kept exactly while the value still shows them, so a gray keeps its hue and black keeps its saturation: a slider moved to black and back returns to the same color.
- The native input carries the channel, not the color: `name` on the root or on `SliderThumbInput` submits `217` or `50`. Submit the color through a hidden input of your own, from `onChangeValue`.
- The slider is always controlled by its color, so a form reset does not move it. Restore the color yourself in `onReset`, as in [Form/Integration](./examples.md#formintegration).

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
