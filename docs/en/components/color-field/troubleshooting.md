# ColorField Troubleshooting

## Value Is Empty While The Text Shows A Color

### Symptom

The input shows `#f80`, but `onChangeValue` reported `''`.

### Likely Cause

A short hex is not a whole color until the focus leaves the input, which expands it to `#ff8800`. With `alpha`, the field also needs six or eight digits.

### How To Verify

- Leave the input and check whether the text expands and `onChangeValue` reports the color.

### Fix

Treat `''` as "no color yet". If users submit with <kbd>Enter</kbd> right after a short hex, the form check fails with a format mismatch; say in the hint that six digits are expected, as in [Error](./examples.md#error).

## Format Message Does Not Say The Format

### Symptom

Submitting an incomplete color shows a generic "match the requested format" message.

### Likely Cause

The field reports an incomplete color with the message the browser gives a format mismatch.

### How To Verify

- Type three or four digits and submit with <kbd>Enter</kbd>.

### Fix

Write your own message in `onInvalid` and show it with `HelperText invalid`, as in [Error](./examples.md#error).

## Picks In The Popover Do Not Reach The Field

### Symptom

The area or the presets in the popover move, but the input keeps its text.

### Likely Cause

The parts are inside a `ColorPicker` of their own, which they edit instead of the field. Or the field is `readOnly`, which ignores picks.

### How To Verify

- Look for a `ColorPicker` between `ColorField` and the parts, and check `readOnly` on the root.

### Fix

Put the parts directly in the popover, without a `ColorPicker`. A read-only field is meant to show the color only.

## Value Has Eight Digits

### Symptom

`onChangeValue` reports `#ff8000ff` for a typed `#ff8000`.

### Likely Cause

With `alpha`, every value carries the alpha, and six digits are an opaque color.

### How To Verify

- Check `alpha` on the root.

### Fix

Drop `alpha` when the color is always opaque, or store the eight digits as they are: CSS reads them.

## Display P3 Value Comes Back As Hex

### Symptom

A `color(display-p3 …)` `defaultValue` shows a hex, and a picked color is a hex too.

### Likely Cause

The field is sRGB only, like the hex it shows: other colors are converted.

### How To Verify

- Log the value from `onChangeValue` after a pick.

### Fix

Use a `ColorPicker` with `colorSpace="display-p3"` for wide-gamut colors.
