---
'@vega-ui/react': minor
'@vega-ui/widgets': minor
'@vega-ui/utils': minor
'@vega-ui/core': minor
---

New color components, valued like a native `<input type="color">`: a lowercase `#rrggbb`, or `color(display-p3 r g b)` with six decimals and `colorSpace="display-p3"`. With `alpha` an sRGB color is `#rrggbbaa`, where a native input gives `color(srgb r g b / a)`, so the value of `ColorField` stays the hex it shows. `colorSpace` takes the native keywords `'limited-srgb'` (the default) and `'display-p3'`, typed `ColorInputSpace`.

- `ColorPicker` holds one color for the color parts inside it and renders no element of its own. It keeps the hue and saturation a gray or black loses, so a color moved to black and back returns to the same hue.
- `ColorSwatch` shows a color in a circle, over a checkerboard for translucent colors; `--color-swatch-br-ratio` below `1` rounds it into a square, also for the swatches of a `ColorSwatchPicker`, which are drawn by it; `asChild` draws it on a link, a button or an input; inside a `ColorPicker` or `ColorField` it shows their color.
- `ColorSwatchPicker` and `ColorSwatchPickerItem` pick a color from a palette: every item is a native radio button, or a checkbox with `multiple`, so the arrows, `name`, `required` and the form submission work natively; pass `name` so the radios form one group. A color matches a swatch in any format, like `#F00` and `#ff0000`. An item with `value=''` is a "no color" swatch, drawn struck through, and `ColorSwatch` draws an empty color the same way.
- `ColorSlider`, `ColorSliderTrack` and `ColorSliderThumb` change one `channel` (`hue`, `saturation`, `brightness`, `red`, `green`, `blue` or `alpha`) on a `Slider` filled with the gradient of the channel.
- `ColorArea`, `ColorAreaThumb` and `ColorAreaInput` change the saturation across and the brightness upwards, by pointer and by two native range inputs; right-to-left areas mirror the saturation.
- `ColorField`, `ColorFieldInput` and `ColorFieldTrigger` type a hex color: the input prefixes `#`, keeps only hex digits, expands a short `#f80` when the focus leaves and is invalid as a format mismatch until the color is whole. The field is also a `ColorPicker` for the parts inside it, so a swatch in the trigger and color parts in a popover show and pick its color.

`@vega-ui/widgets` adds the `color`, `color-area` and `color-field` widgets. `@vega-ui/utils` adds `parseColor`, `formatColor`, `convertColor` between sRGB and display-p3, `rgbToHsb`, `hsbToRgb`, and the WCAG `getRelativeLuminance`, `getContrastRatio` and `getReadableColor`, the white or black, or the best given color, to write on a picked color.

`@vega-ui/core`: `act.focusPart` takes the focus options of `act.focus`, such as `focusVisible: false` for a focus moved by a pointer press.
