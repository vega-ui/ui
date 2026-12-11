# ColorSlider Comparison

## Quick Decision Rule

Use `ColorSlider` when users adjust one channel of a color by eye: the hue of a theme, the opacity of an overlay, the red of a brand color.

## `ColorSlider` vs `<input type="color">`

Use `ColorSlider` to change one channel in place, with a track that shows how the color changes and a value in the same format as the native input, but `#rrggbbaa` for an sRGB color with alpha.

Use `<input type="color">` when any color will do and the browser picker is acceptable: it opens a system dialog that looks different in every browser and cannot be composed or styled.

Main trade-off: the native input is one element with a full picker behind it, while `ColorSlider` is always on screen and changes exactly one channel.

## `ColorSlider` vs `<input type="range">`

Use `ColorSlider` when the number is a channel of a color: it paints the gradient of the channel, fills the thumb with the color and keeps the other channels of the color.

Use `<input type="range">`, or [`Slider`](../slider/index.md), when the number stands for itself, like a volume or a zoom.

Main trade-off: `ColorSlider` is a range input that knows the color, while a plain range input knows only a number, so you would convert the color, paint the track and keep the hue of a gray yourself.

## `ColorSlider` vs a `NumberField`

Use `ColorSlider` to explore a channel by dragging. Its input is a native range, accurate to one step from the keyboard.

Use a [`NumberField`](../number-field/index.md) to type an exact number, like an opacity of `40%`: read the channel with `parseColor` and write it back with `formatColor` from `@vega-ui/utils`, as in [Opacity In Percent](../color-field/patterns.md#opacity-in-percent).

Main trade-off: the slider is fast and visual, the field is exact but needs the conversion in your code.

## Choose This Component When

- The color is edited visually, in a picker or a settings panel.
- One channel matters on its own, like the opacity of a scrim.
- Users should see the range of a channel before they pick.

## Do Not Choose This Component When

- The color comes from a fixed palette; use `ColorSwatchPicker`.
- The color is typed as a hex; use `ColorField`.
- The value is a number that is not a channel of a color; use `Slider`.
