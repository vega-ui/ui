---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: the color widget returns an uncontrolled color to `defaultValue` on a form reset and leaves a controlled one to the parent.
- `@vega-ui/react`: a form reset returns an uncontrolled `ColorPicker`, `ColorArea` or `ColorSlider` to `defaultValue`, like a native color input. `ColorArea`, `ColorSlider` and `ColorSwatchPicker` give their color the element that holds their inputs, so the reset of that form reaches it.
