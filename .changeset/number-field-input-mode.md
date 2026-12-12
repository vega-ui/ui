---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

`NumberFieldInput` asks for a keyboard with the decimal separator, `inputMode='decimal'`, while `maximumFractionDigits` is above 0, the default. It always asked for `numeric`, which on an iPhone has no separator, so a fraction could not be typed. Whole numbers keep `numeric`, and your own `inputMode` still wins.
