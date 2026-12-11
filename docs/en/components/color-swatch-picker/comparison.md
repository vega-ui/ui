# ColorSwatchPicker Comparison

## Quick Decision Rule

Use `ColorSwatchPicker` when users pick from a short, fixed palette of colors. Use a full `ColorPicker` when any color may be picked, and put a `ColorSwatchPicker` inside it for presets.

## `ColorSwatchPicker` vs Native Radio Buttons

A `ColorSwatchPicker` is a group of native `<input type="radio">` elements, so it behaves like them: the same keyboard, `name`, `required`, `FormData` and reset.

It adds what plain radio buttons leave to you: each radio is drawn as a swatch of its color with a ring when checked, a translucent color shows a checkerboard, and `value` matches the swatches as colors, so `#F00` checks the swatch `#ff0000`.

Main trade-off: the swatch has no visible text, so every swatch needs an `aria-label`; use radio buttons with labels when the names matter more than the colors.

## `ColorSwatchPicker multiple` vs Native Checkboxes

With `multiple`, the swatches are native `<input type="checkbox">` elements under one `name`, and `onChangeValue` reports the array of checked colors.

Native checkboxes have no group-level `required`; the same holds here, so check "at least one color" yourself.

Main trade-off: a compact palette for several colors, with the same limits as a checkbox group.

## `ColorSwatchPicker` vs `<input type="color">`

A native `<input type="color">` opens the system color dialog: any color, the browser's own look, no palette of your own and, in most browsers, no alpha.

A `ColorSwatchPicker` offers only your colors, in place, with your look, and takes and reports lowercase `#rrggbb` values, like the native input, and `#rrggbbaa` with alpha, where the native input, when it has alpha at all, gives `color(srgb r g b / a)`.

Main trade-off: a palette keeps colors consistent across a product; the native input or a `ColorPicker` lets users pick anything.

## `ColorSwatchPicker` vs `ColorPicker`

Use `ColorSwatchPicker` alone for a fixed palette: accent colors, calendar colors, label colors.

Use `ColorPicker` with `ColorArea` or `ColorSlider` when users need any color. Put a `ColorSwatchPicker` inside it for presets: the swatch of the current color is checked, and a pick sets the color of the picker.

Main trade-off: a palette is one tap and always on brand; a picker is precise but takes more space and effort.

## `ColorSwatchPicker` vs `SegmentedControl`

Use `SegmentedControl` for a few options with text or icons. Use `ColorSwatchPicker` when the option is the color itself.

## Choose This Component When

- The colors come from a fixed palette of up to a few dozen colors.
- The value is a color, or several colors with `multiple`.
- The picker belongs in a form, a settings panel, or a `ColorPicker` as presets.

## Do Not Choose This Component When

- Users need any color; use `ColorPicker`, or a native `<input type="color">`.
- The options are not colors, or their names matter more than their colors; use radio buttons or `SegmentedControl`.
- The palette has hundreds of colors; a swatch grid that large is hard to scan and to name.
