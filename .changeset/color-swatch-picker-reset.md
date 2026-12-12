---
"@vega-ui/widgets": minor
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: a new `color-swatch-picker` widget keeps the default checked state of every swatch at a controlled value, so a form reset keeps that value; it also exports `isSameSwatchColor` and `includesSwatchColor`.
- `@vega-ui/react`: a form reset no longer checks the swatch of the first render in a controlled `ColorSwatchPicker` or one inside a `ColorPicker` while the value stays the same. The swatch of the current value stays checked and submitted, and a value the parent sets in `onReset` of the form is checked.
