---
'@vega-ui/widgets': minor
'@vega-ui/react': patch
---

- `@vega-ui/widgets/color-swatch-picker` exports `checkedOf`, whether a picker checks the swatch of a color.
- A `ColorSwatchPicker` inside a `ColorPicker` no longer renders every swatch while the color changes: a swatch renders only when its checked state changes.
