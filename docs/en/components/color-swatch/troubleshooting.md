# ColorSwatch Troubleshooting

## The Swatch Is Black

### Symptom

A swatch without `color` shows black.

### Likely Cause

It is not inside a `ColorPicker` or `ColorField`, or it is rendered in a portal outside of it.

### How To Verify

- Check that the swatch is a descendant of the picker or the field in the React tree.

### Fix

Move the swatch inside the `ColorPicker` or `ColorField`, wrapping a `Popover` with the root when the swatch is in its trigger, or pass `color`.

## The Swatch Is Struck Through

### Symptom

A swatch shows a diagonal line instead of a color, for example in a `ColorField` while typing.

### Likely Cause

The swatch has no color: `color=''`, or the enclosing `ColorPicker` or `ColorField` holds `''`. A field holds `''` while the text is incomplete, and a picker after a "no color" swatch.

### How To Verify

- Check `data-empty` on the swatch element, and the value of the picker or the field in `onChangeValue`.

### Fix

Nothing to fix while users type, or when "no color" is a real choice. Otherwise pass a color, or keep the "no color" swatch out of the palette.

## The Swatch Shows Only The Checkerboard

### Symptom

A swatch shows the checkerboard and no color.

### Likely Cause

A `color` with a zero alpha, or an invalid CSS color, leaves only the checkerboard.

### How To Verify

- Check `color` in the browser's style inspector: `--color-swatch-color` must be a valid color.

### Fix

Pass a valid CSS color, or a color with some opacity.

## A Custom Size Does Nothing

### Symptom

`size='2xl'` renders a 32px swatch.

### Likely Cause

`size` accepts any string, but only `xs` to `xl` have styles; any other size keeps the `md` size.

### How To Verify

- Check the `data-size` attribute and the computed `--color-swatch-size`.

### Fix

Style `[data-size='2xl']` in your CSS with `--color-swatch-size`, or set `--color-swatch-size` inline.

## The Swatch Is Round Instead Of Square

### Symptom

A swatch should be a rounded square but is a circle.

### Likely Cause

The rounding comes from `--color-swatch-br-ratio`, which defaults to `1`, a circle. There is no prop for it.

### How To Verify

- Check the computed `--color-swatch-br-ratio` on the swatch.

### Fix

Set `--color-swatch-br-ratio` below `1`, for example `0.25`, on the swatch or on a container of swatches.
