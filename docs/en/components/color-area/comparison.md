# ColorArea Comparison

## Quick Decision Rule

Use `ColorArea` when users should pick the saturation and the brightness of a color by eye, usually in a `ColorPicker` next to a hue slider.

## `ColorArea` vs `<input type="color">`

Use `ColorArea` when the picker is part of your interface: it is styled with your tokens, sits inside your layout or popover, keeps alpha with `alpha`, and works with the other color parts through `ColorPicker`.

Use a native `<input type="color">` when the system picker of the browser is enough and its look does not matter.

Main trade-off: the value is the same lowercase `#rrggbb`, but the native input opens a different picker in every browser and operating system, while `ColorArea` is one of the parts you compose.

## `ColorArea` vs `ColorSlider`

Use `ColorArea` for two channels at once, the saturation and the brightness.

Use [`ColorSlider`](../color-slider/index.md) for one channel, like the hue or the opacity of a color.

Main trade-off: the area shows the whole range of shades of one hue, while a slider takes less room and changes one channel precisely.

## `ColorArea` vs `ColorSwatchPicker`

Use `ColorArea` when any color is allowed.

Use [`ColorSwatchPicker`](../color-swatch-picker/index.md) when the design system allows only a few colors.

Main trade-off: the area gives freedom, while a palette keeps colors consistent and accessible.

## Choose This Component When

- Users pick a color visually, in an editor, a theme builder or a picker popover.
- The hue comes from a slider next to the area.
- The color may be any shade.

## Do Not Choose This Component When

- Users need an exact value; use [`ColorField`](../color-field/index.md), or put the area in its popover.
- Only a few colors are allowed; use `ColorSwatchPicker`.
- The control must change the hue alone; use a hue `ColorSlider`.
