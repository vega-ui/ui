# ColorSwatchPicker Anatomy

## Overview

`ColorSwatchPicker` is a [compound component](../../glossary.md#compound-component): a group element that holds the picked color and a native input for every swatch.

## Required Parts

### `ColorSwatchPicker`

Required. A `<div>` with `role="radiogroup"`, or `role="group"` with `multiple`. Owns the picked color, `name`, `required`, `disabled` and the swatch `size`, and lays the swatches out in a wrapping row. Name it with `aria-label` or `aria-labelledby`.

### `ColorSwatchPickerItem`

Required, one per color. A native `<input type="radio">`, or `type="checkbox"` with `multiple`, drawn in the color of its `value` with a ring when checked, or struck through for `value=''`, no color. It renders nothing else: no label and no icon. Give it an `aria-label` with the name of the color.

## Optional Parts

None. A visible group label is your own element, linked with `aria-labelledby`, and the color names live in the `aria-label`s.

## Composition Order

1. `ColorSwatchPicker`
2. `ColorSwatchPickerItem`, one per color

## Valid Composition Patterns

<!-- example: color-swatch-picker/minimal-composition.tsx -->
```tsx
import { ColorSwatchPicker, ColorSwatchPickerItem } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSwatchPicker aria-label='Accent color' name='accent' defaultValue='#007aff'>
      <ColorSwatchPickerItem value='#ff3b30' aria-label='Red' />
      <ColorSwatchPickerItem value='#ff9500' aria-label='Orange' />
      <ColorSwatchPickerItem value='#34c759' aria-label='Green' />
      <ColorSwatchPickerItem value='#007aff' aria-label='Blue' />
      <ColorSwatchPickerItem value='#af52de' aria-label='Purple' />
    </ColorSwatchPicker>
  );
}
```
<!-- /example -->

A `ColorSwatchPicker` inside a `ColorPicker` next to `ColorArea` or `ColorSlider` is a valid composition too: the swatches become presets of the picker; see [Controlled/Stateful](./examples.md#controlledstateful).

## Invalid Composition Patterns

### `ColorSwatchPickerItem` outside `ColorSwatchPicker`

The swatch has no group to read its `name`, size and picked state from, so it is a bare input that nothing listens to.

### Other controls between the swatches

The arrows move only between radio buttons with the same `name`, and the group role promises swatches only. Put buttons such as "Custom color…" next to the picker, not inside it.

### Labels wrapped around the swatches

`ColorSwatchPickerItem` is the input itself; wrapping it in a `<label>` with text adds a visible name the swatch layout does not expect. Name the swatch with `aria-label` instead.
