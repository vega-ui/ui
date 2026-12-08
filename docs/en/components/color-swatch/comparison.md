# ColorSwatch Comparison

## Quick Decision Rule

Use `ColorSwatch` to show a color; use `ColorSwatchPicker` to let users pick one.

## `ColorSwatch` vs `ColorSwatchPicker`

Use `ColorSwatch` for a preview, a legend or a palette that users only read.

Use `ColorSwatchPicker` for a choice of preset colors: each swatch is a native radio button, or a checkbox with `multiple`, with a ring when picked.

Main trade-off: `ColorSwatch` is a plain surface with no state, while `ColorSwatchPicker` adds focus, keys and form submission.

## `ColorSwatch` vs `Avatar` or `Badge`

Use `ColorSwatch` when the color itself is the content.

Use `Avatar` for a person or an entity, and `Badge` for a status or a count that happens to be colored.

Main trade-off: `ColorSwatch` shows any color with a checkerboard for translucency, while `Avatar` and `Badge` take their colors from their variants.

## Choose This Component When

- A color, a token or a palette entry is shown next to its name or value.
- A picker or a color field needs a preview of the color being edited.
- The colors of a product or a calendar are shown as small dots.

## Do Not Choose This Component When

- Users should pick the color; use `ColorSwatchPicker`.
- The color only decorates a status; use `Badge`.
- The color is a large background area; style the element itself.
