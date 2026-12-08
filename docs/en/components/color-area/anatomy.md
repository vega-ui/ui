# ColorArea Anatomy

## Overview

`ColorArea` is a [compound component](../../glossary.md#compound-component): one root that draws the square of the hue and takes the pointer, a thumb that draws the point of the color, and two native range inputs that take the focus and the keys, one per axis.

## Required Parts

### `ColorArea`

Required. Owns the color, or reads it from the enclosing `ColorPicker`, draws the square of its hue and moves the color to a pressed or dragged point. It renders a `<div>` with `data-color-area`.

### `ColorAreaInput axis='x'`

Required. A visually hidden `<input type="range">` from `0` to `100` for the saturation. It takes the focus on a press and the keys of both axes. Name it with `aria-label`, for example "Saturation".

### `ColorAreaInput axis='y'`

Required. The same input for the brightness. Name it with `aria-label`, for example "Brightness".

### `ColorAreaThumb`

Required for a usable area. A `<div>` drawn at the point of the color and filled with it. It is `aria-hidden`, lets the pointer through to the area, and shows the focus ring while either input has `:focus-visible`.

## Optional Parts

There are no optional parts inside the area. Around it, a `ColorPicker` shares the color with other color parts: a hue `ColorSlider` changes the hue the area shows, and a `ColorSwatch` shows the result.

## Composition Order

1. `ColorPicker`, when other parts share the color
2. `ColorArea`
3. `ColorAreaThumb`
4. `ColorAreaInput axis='x'`
5. `ColorAreaInput axis='y'`

The inputs follow each other in the tab order: saturation first, then brightness.

## Valid Composition Patterns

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

With a hue slider in a `ColorPicker`, as most pickers need; see [Basic](./examples.md#basic).

## Invalid Composition Patterns

### `ColorAreaInput` or `ColorAreaThumb` outside `ColorArea`

The parts read the point and the inputs from the area; outside it they have nothing to read.

### Two inputs of the same axis

Each axis has one input. A second `axis='x'` input takes the same value and adds a duplicate tab stop.

### Area without inputs

Without `ColorAreaInput`s the area works only with a pointer: keyboard and screen reader users cannot change the color.
