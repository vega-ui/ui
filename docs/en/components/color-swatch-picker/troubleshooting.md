# ColorSwatchPicker Troubleshooting

## Several Swatches Stay Checked Or The Arrows Do Not Move

### Symptom

After a click, the previously picked swatch stays checked too, the arrows do not move between swatches, or <kbd>Tab</kbd> stops on every swatch.

### Likely Cause

The picker has no `name`. The browser groups radio buttons by `name`, and `ColorSwatchPicker` does not generate one; without it, every swatch is a group of its own.

### How To Verify

- Inspect a swatch: its `<input type="radio">` has no `name` attribute.

### Fix

Pass `name` to every single-color `ColorSwatchPicker`, even when it is not in a form or sits inside a `ColorPicker`. A `multiple` picker is a set of checkboxes, which do not group, so it needs `name` only for form submission.

## No Swatch Is Checked

### Symptom

The picker shows no checked swatch although `value` is set, or inside a `ColorPicker`.

### Likely Cause

The value is not a color of the palette: a typo, a value with a different alpha (`#ff000080` is not `#ff0000`), or, inside a `ColorPicker`, a color the user moved away from the presets. Hex and `color()` values are compared as colors, so `#F00` checks `#ff0000`; any other text, such as `red` or `var(--brand)`, checks only a swatch with the same text.

### How To Verify

- Log `value`, or the value of the `ColorPicker`, and compare it with the swatch values as colors.

### Fix

Store a palette color, or treat "no swatch checked" as a custom color, as in [Controlled/Stateful](./examples.md#controlledstateful). Letter case and short hex do not matter: `#FF9500` and `#f90` match `#ff9500`.

## Translucent Swatch Does Not Stay Checked In A ColorPicker

### Symptom

Picking a swatch like `#8e8e9380` inside a `ColorPicker` changes the color, but the swatch is not checked afterwards.

### Likely Cause

The `ColorPicker` has no `alpha`, so it drops the alpha of the picked swatch and holds `#8e8e93`, which no longer matches the swatch.

### How To Verify

- Log `onChangeValue` of the `ColorPicker`: it reports the color without the alpha.

### Fix

Pass `alpha` to the `ColorPicker`, or use opaque presets there.

## Submitted Color Differs From The ColorPicker Value

### Symptom

`FormData` has `#FF9500`, while the `ColorPicker` or your state holds `#ff9500`.

### Likely Cause

The swatches submit their `value` as written, like native radio buttons, and `onChangeValue` reports it as written too.

### How To Verify

- Compare the `value` props of the swatches with the submitted value.

### Fix

Write the swatch values in the format of a native color input, lowercase `#rrggbb`, or submit the color of the `ColorPicker` through a hidden input of your own.
