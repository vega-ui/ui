# ColorSlider Troubleshooting

## Opacity Slider Does Not Move

### Symptom

A slider with `channel='alpha'` stays at `100`, and every change jumps back.

### Likely Cause

The color has no alpha channel: without `alpha`, like a native color input, every color is opaque.

### How To Verify

- Check `alpha` on the `ColorPicker`, or on the slider when it stands alone.

### Fix

Set `alpha` on the `ColorPicker` that holds the color, or on the standalone slider. The value then carries the alpha: `#rrggbbaa`, or `/ a` in `color(display-p3 …)` when the color is not opaque.

## Value Props On The Slider Are Ignored

### Symptom

`value`, `defaultValue` or `onChangeValue` on a `ColorSlider` do nothing.

### Likely Cause

The slider is inside a `ColorPicker`, which holds the color for all its parts.

### How To Verify

- Look for a `ColorPicker` or a `ColorField` above the slider.

### Fix

Move `value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` to the `ColorPicker`.

## Hue Slider Moves But The Color Stays Gray

### Symptom

Dragging a hue slider moves the thumb, but the swatch and the value stay the same gray.

### Likely Cause

A gray has no hue: the saturation is `0`. The slider changes the hue the color keeps for later, and the value cannot show it.

### How To Verify

- Check the saturation of the color, or whether it is black.

### Fix

Raise the saturation, and the brightness for black, with a `ColorArea` or a saturation slider: the color shows the kept hue.

## Form Submits A Number Instead Of The Color

### Symptom

`FormData` has `217` or `50` where a hex was expected.

### Likely Cause

`SliderThumbInput` is a native range input: it submits the channel, like any range input.

### How To Verify

- Read the field from `FormData` in the submit handler.

### Fix

Keep the color from `onChangeValue` and submit it through a hidden input of your own, as in [Form/Integration](./examples.md#formintegration).

## Form Reset Does Not Restore The Color

### Symptom

After a reset of the form the sliders keep the changed color.

### Likely Cause

The slider follows its color, which a form reset does not touch.

### How To Verify

- Reset the form and compare the value from `onChangeValue` with the initial color.

### Fix

Keep the color in state and restore it in `onReset` of the form.

## Vertical Slider Collapses

### Symptom

A slider with `orientation='vertical'` shows no track.

### Likely Cause

A vertical slider takes its height from its parent.

### How To Verify

- Inspect the height of the root.

### Fix

Give the slider a `height`, or stretch it in a flex row, as in [Layout/Overlay](./examples.md#layoutoverlay).
