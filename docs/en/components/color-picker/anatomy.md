# ColorPicker Anatomy

## Overview

`ColorPicker` is a [compound component](../../glossary.md#compound-component) that coordinates the color parts inside it through one shared color. It renders no element, so the layout around the parts is yours.

## Required Parts

### `ColorPicker`

Required. Owns the color, its format (`alpha` and `colorSpace`), and the hue and saturation a gray or black loses. It reads `value` or `defaultValue` and reports changes through `onChangeValue`.

### A color part

At least one part that changes the color:

- `ColorArea`: the saturation across and the brightness upwards, in a square of the hue.
- `ColorSlider`: one channel, `hue`, `saturation`, `brightness`, `red`, `green`, `blue` or `alpha`.
- `ColorSwatchPicker`: a palette of preset colors.

Each of them also works on its own, outside a `ColorPicker`, with the same `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` props.

## Optional Parts

### `ColorSwatch`

Optional swatch that shows the color. Without its own `color` it shows the color of the enclosing `ColorPicker`, struck through while the value is `''`. See [ColorSwatch](../color-swatch/index.md).

## Composition Order

1. `ColorPicker`
2. Your layout markup
3. `ColorArea`
4. `ColorSlider` for each remaining channel
5. `ColorSwatchPicker` and `ColorSwatch`

## Valid Composition Patterns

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

A hue slider alone, swatches with a hue slider, or a `Popover` with the parts behind a trigger of your own are valid compositions too; see [Examples](./examples.md).

## Invalid Composition Patterns

### A color part with its own `value` inside `ColorPicker`

Inside a `ColorPicker` a part changes the color of the picker; its own `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` are ignored. Put them on the root.

### A multiple `ColorSwatchPicker` inside `ColorPicker`

A `ColorSwatchPicker multiple` picks several colors and is not bound to the picker. Use a single picker to set the color.

### Two `ColorPicker`s for one color

Nested pickers each hold a color of their own, and every part follows the nearest one. Put all the parts of one color under one root.
