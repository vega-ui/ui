# ColorField Anatomy

## Overview

`ColorField` is a [compound component](../../glossary.md#compound-component) that coordinates a typed hex, an optional picker popover of color parts, and the shared color under one root.

## Required Parts

### `ColorField`

Required. Owns the color, its format and `alpha`, and is the `ColorPicker` of the color parts inside it. It renders a `TextField`, so `size` and the other field props go here.

### `ColorFieldInput`

Required. The masked text input of the hex color.

## Optional Parts

### `ColorFieldTrigger`

Optional button that opens the picker popover. It renders a transparent `Button` with `aria-haspopup="dialog"` and no content of its own: pass a `ColorSwatch` or an icon as children with `square` and an `aria-label`, or a text like "Choose color". Put it in `PopoverTrigger asChild` before the input, so the swatch reads first and its code after it.

### Popover with color parts

The popover is a `Popover` with a `PopoverContent role='dialog'` named with `aria-label`; `placement='bottom-start'` opens it under the swatch. Inside it, any color part picks the color of the field: a `ColorArea` with a hue `ColorSlider`, an opacity `ColorSlider` with `alpha`, or a `ColorSwatchPicker` of presets, with a `value=''` swatch that clears the field. Compose the layout with your own markup.

### `ColorSwatch`

Optional. Anywhere inside the field it shows the color: in the trigger, or before the input in a field without a picker.

## Composition Order

1. `ColorField`
2. `Popover` with a `PopoverContent role='dialog'`, before the input
3. `PopoverTrigger asChild` with `ColorFieldTrigger` and a `ColorSwatch`
4. `PopoverContent`
5. Color parts: `ColorArea`, `ColorSlider`, `ColorSwatchPicker`
6. `ColorFieldInput`

## Valid Composition Patterns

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

An input alone, or an input with a `ColorSwatch` and no popover, is a valid composition too; see [Edge](./examples.md#edge).

## Invalid Composition Patterns

### `ColorFieldInput` outside `ColorField`

The input has no color state or mask to read.

### A `ColorPicker` inside the field

Parts inside a nested `ColorPicker` edit that picker, so their picks never reach the field. Put the parts directly in the popover.

### Trigger without a popover

`ColorFieldTrigger` without a `Popover` and color parts suggests a picker that does not exist.
