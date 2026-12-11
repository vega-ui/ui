# ColorSlider

## Doc Profile

`advanced interactive`

## Summary

`ColorSlider` is a [compound component](../../glossary.md#compound-component) that changes one channel of a color, the hue, saturation, brightness, alpha, red, green or blue, along a track painted with the gradient of that channel. It is a [`Slider`](../slider/index.md): its thumb is a `SliderThumb` with a native `<input type="range">` that reports the channel, while its value is a color string, a lowercase `#rrggbb` like the value of a native `<input type="color">`. Inside a [`ColorPicker`](../color-picker/index.md) it changes the color of the picker; on its own it holds a color.

## Imports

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

## Exported Types

- `ColorSliderProps`
- `ColorSliderTrackProps`
- `ColorSliderThumbProps`

## Minimal Composition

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

`ColorSlider` takes the parts of a `Slider`: `ColorSliderTrack` instead of `SliderTrack` and `SliderRange`, and a `SliderThumb` with a `SliderThumbInput` and a `ColorSliderThumb` instead of `SliderThumbIndicator`. `channel` picks what the slider changes; `min`, `max` and `step` come from the channel.

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own and import that component everywhere. `MyColorSlider` passes its props to `ColorSlider`, `channel`, `name` and the color props included, and its `id` to the range input for a `Label`. See [Component recipes](../../recipes.md).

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

## Required Parts

- `ColorSlider`: root, the channel and the color it changes
- `SliderThumb`: the handle
- `SliderThumbInput`: the native range input of the handle, named with `aria-label` or a `Label`

## Optional Parts

- `ColorSliderTrack`: the track painted with the gradient of the channel
- `ColorSliderThumb`: the visual handle filled with the current color; without it the thumb is invisible

## Composition Order

1. `ColorPicker`, when several parts share the color
2. `ColorSlider`
3. `ColorSliderTrack`
4. `SliderThumb` with `SliderThumbInput` and `ColorSliderThumb` inside

## Variants

- Channel: `hue`, `saturation`, `brightness`, `alpha`, `red`, `green`, `blue`
- Inside a `ColorPicker` or standalone with `value` or `defaultValue`
- Size: `sm`, `md`, `lg`
- Orientation: `horizontal` or `vertical`
- Color space: sRGB hex values or Display P3 with `colorSpace="display-p3"`

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)
- [Slider](../slider/index.md): the parts, keyboard and form behavior it inherits
- [Color inputs](../../families/color-inputs.md): choosing between the color components

## Edge Cases

- The hue runs from `0` to `360`: both ends are the same red, so `End` on a hue slider still shows red.
- On a gray, which has no hue of its own, the hue slider moves its thumb, but the value stays the same gray; on black the saturation slider does the same. The color keeps that hue and saturation, and shows them again when it gets its saturation and brightness back.
- `channel="alpha"` needs `alpha` on the `ColorPicker` or on the standalone slider: without it every color is opaque, and the slider stays at `100`.
- Inside a `ColorPicker`, `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` of the slider are ignored: the picker holds the color.

## Common Mistakes

- Leaving the `SliderThumbInput` without a name: the slider is announced as a bare number.
- Passing `min`, `max` or `step`: they come from the channel.
- Expecting the native input, and the form, to carry the color: the input carries the channel number, `217` or `50`; the color string comes from `onChangeValue`.
- Composing `SliderRange` or `SliderThumbIndicator`: a color slider is painted by `ColorSliderTrack` and `ColorSliderThumb`.
