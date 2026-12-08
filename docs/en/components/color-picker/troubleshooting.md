# ColorPicker Troubleshooting

## The Parts Do Not Share The Color

### Symptom

Dragging the area does not move the slider, or the swatch stays black.

### Likely Cause

The parts are not inside one `ColorPicker`: each part outside a picker holds a color of its own, and a swatch outside one is black. Two nested `ColorPicker`s split the parts between two colors.

### How To Verify

- Check that every part is a descendant of the same `ColorPicker`, also through portals such as `PopoverContent`.

### Fix

Wrap all the parts, and the `Popover` they sit in, in one `ColorPicker`, and remove the color props from the parts.

## The Opacity Resets After A Pick

### Symptom

With `alpha`, a preset swatch or a color picked from the screen sets the opacity back to 100%.

### Likely Cause

A `#rrggbb` swatch is opaque, and so is the browser's `EyeDropper` pick: a pick sets the whole color, alpha included.

### How To Verify

- Compare the value before and after the pick in `onChangeValue`.

### Fix

Give the presets an alpha of their own, `#rrggbbaa`, or keep the opacity in your state and apply it again in `onChangeValue` when that suits the product.

## The Value Is Not What Was Passed

### Symptom

`value='#3B82F6'` comes back as `#3b82f6`, `'#f80'` as `#ff8800`, or `'#3b82f680'` as `#3b82f6`.

### Likely Cause

The picker reports the color in the format of a native color input: a lowercase six-digit hex, with the alpha only when `alpha` is set.

### How To Verify

- Check `alpha` and `colorSpace` on the root, and log the value from `onChangeValue`.

### Fix

Store the value as the picker reports it, and set `alpha` when the color should keep its opacity.

## The Form Does Not Submit The Color

### Symptom

`FormData` has no color after submit.

### Likely Cause

`ColorPicker` renders no input and has no `name`.

### How To Verify

- Read the form with `new FormData(form)` in the submit handler.

### Fix

Keep the color from `onChangeValue` and render `<input type='hidden' name='color' value={color} />`, as in [Form/Integration](./examples.md#formintegration).
