---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: the color field widget takes any pasted CSS color that is not only hex digits as the whole color, not only a `color()` text.
- `@vega-ui/react`: a CSS color pasted into `ColorFieldInput`, like `rgb(0 128 255)`, `oklch(0.7 0.1 200)` or `red`, replaces the text with its hex, where its hex digits were picked out of the text.
