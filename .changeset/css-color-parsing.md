---
"@vega-ui/utils": minor
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

- `@vega-ui/utils`: `parseColor` reads any CSS color like a native color input: named colors and `transparent`, `rgb()`, `rgba()`, `hsl()` and `hsla()` in the modern and the legacy syntax, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()` and `color()` in every predefined color space, with `none` and an alpha after `/`. A color outside the sRGB gamut keeps components outside `0` to `1`.
- `@vega-ui/widgets`: the color widget clips a color outside the gamut of its color space to it, like a native color input, instead of reporting a saturation or brightness above `100`.
- `@vega-ui/react`: `ColorPicker`, `ColorArea`, `ColorSlider`, `ColorField` and `ColorSwatchPickerItem` take any CSS color, like `red` or `oklch(0.7 0.1 200)`, where only a hex or `color()` was read and any other color was black.
