# ColorSlider Anatomy

## Overview

`ColorSlider` is a `Slider` with a color instead of a number. The root reads one channel from the color, in the units of that channel, and passes it to the `Slider` as its value; a change of the thumb writes the channel back into the color. `ColorSliderTrack` paints the gradient of the channel and `ColorSliderThumb` the current color.

## Required Parts

### `ColorSlider`

Required. Holds the channel and the color: the color of the enclosing `ColorPicker`, or a color of its own from `value` or `defaultValue`. It renders a `Slider`, so `size`, `orientation`, `disabled`, `name` and the `<div>` attributes go here.

### `SliderThumb`

Required. The handle of the one value. A color slider has one thumb: leave `index` at `0`.

### `SliderThumbInput`

Required, a direct child of `SliderThumb`. The native `<input type="range">` with the `min`, `max` and `step` of the channel: it takes the focus, the keys and the pointer, reports the channel to assistive technologies and submits it under its `name`.

## Optional Parts

### `ColorSliderTrack`

The track, painted with the gradient of the channel from its minimum to its maximum over a checkerboard that shows through a translucent color. The hue runs through the whole spectrum; the other channels change only themselves, so a brightness track goes from black to the current color at full brightness. Without it the thumb still works over an invisible track.

### `ColorSliderThumb`

The visual handle, a direct child of `SliderThumb`, filled with the current color and ringed with the background color. It is a `SliderThumbIndicator`, so it is `aria-hidden`, lets the pointer through to the input and follows its hover, active, focus and disabled states.

## Composition Order

1. `ColorSlider`
2. `ColorSliderTrack`
3. `SliderThumb`
   1. `SliderThumbInput`
   2. `ColorSliderThumb`

## Valid Composition Patterns

<!-- example: color-slider/hue-and-opacity-of-a-highlight.tsx -->
```tsx
import { CSSProperties } from 'react';
import {
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const squareSwatch = { '--color-swatch-br-ratio': 0.25 } as CSSProperties;

export default function HueAndOpacityOfAHighlight() {
  return (
    <ColorPicker defaultValue='#ffcc0080' alpha>
      <div style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 320 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch style={squareSwatch} size='lg' />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Text style={{ fontWeight: 600 }}>Highlight</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Marks search matches in documents.</Text>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-hue'>Hue</Label>
          <ColorSlider channel='hue'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-opacity'>Opacity</Label>
          <ColorSlider channel='alpha'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-opacity' />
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

A slider alone with `value` or `defaultValue` is a valid composition too, for example the opacity of an overlay; see [Controlled/Stateful](./examples.md#controlledstateful).

## Invalid Composition Patterns

### Several thumbs

A color slider changes one channel of one color. A second `SliderThumb` with `index={1}` has no value to read.

### `SliderRange` or `SliderThumbIndicator` inside `ColorSlider`

`SliderRange` paints the primary color over the gradient, and `SliderThumbIndicator` draws a plain handle instead of the color. Use `ColorSliderTrack` and `ColorSliderThumb`.

### `channel="alpha"` without `alpha`

The color has no alpha channel to change: the slider stays at `100`. Set `alpha` on the `ColorPicker`, or on the slider when it stands alone.

### Vertical slider without a height

The control renders, but the track collapses. Give a vertical slider a height, or stretch it in a flex row.
