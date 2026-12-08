# ColorArea Troubleshooting

## Value Props Are Ignored

### Symptom

`value`, `defaultValue` or `onChangeValue` on the area do nothing.

### Likely Cause

The area is inside a `ColorPicker`, or inside a `ColorField`, which is a picker for its parts. There it edits the color of the picker and ignores its own value props, `alpha` and `colorSpace`.

### How To Verify

- Look for a `ColorPicker` or a `ColorField` above the area.

### Fix

Set `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` on the picker.

## The Square Is Red For A Gray Color

### Symptom

An area that starts with a gray, white or black value shows a red square.

### Likely Cause

These colors have no hue, and a hue of `0` is red.

### How To Verify

- Check the starting value of the area or its picker.

### Fix

Pair the area with a hue `ColorSlider` in a `ColorPicker`, so users pick the hue first. Once the color holds a hue, the area keeps it when the color turns gray.

## The Color Changes More Than Expected

### Symptom

A step of the saturation from `#3b82f6` gives `#3880f5`, where only a more saturated `#3b82f6` was expected.

### Likely Cause

The inputs hold whole percents. A change of one axis rounds the other to a whole percent too.

### How To Verify

- Read the values of both inputs before and after the step.

### Fix

Nothing to fix for a visual picker: the inputs are native ranges, accurate to one step from the keyboard. For an exact color, let users type it in a `ColorField`; for typed numbers, see [Opacity In Percent](../color-field/patterns.md#opacity-in-percent).

## No Focus Ring

### Symptom

Keyboard users cannot see where the focus is.

### Likely Cause

`ColorAreaThumb` is missing or hidden. The inputs are visually hidden, so the thumb draws the focus ring.

### How To Verify

- Check that `ColorAreaThumb` is inside `ColorArea` and its outline is not overridden.

### Fix

Add `ColorAreaThumb`, as in [Minimal Composition](./index.md#minimal-composition).

## The Area Is Not Square

### Symptom

The area is stretched or squashed.

### Likely Cause

Both `width` and `height` are set, which overrides `aspect-ratio: 1`.

### How To Verify

- Inspect the `width`, `height` and `inline-size` of the root.

### Fix

Set only the width, or `--color-area-size`, and let the height follow.
