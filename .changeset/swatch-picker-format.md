---
"@vega-ui/widgets": minor
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: the color swatch picker widget takes a `format` option, and `isSameSwatchColor` and `includesSwatchColor` take a format, to match swatches in the format of an enclosing color.
- `@vega-ui/react`: inside a `ColorPicker` or `ColorField`, a `ColorSwatchPicker` matches its swatches in the format of the picker, so a picked swatch the picker rounds to a hex, like `color(display-p3 0.5 0.3 0.2)` in an sRGB picker, stays checked.
