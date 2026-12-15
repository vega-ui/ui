---
"@vega-ui/widgets": patch
---

The color comparison of swatches moves to `@vega-ui/widgets/color`, next to the format of the color value it follows: `isSameColorValue` compares in full precision when no format is given, and `includesColorValue` tells whether a color is one of several. The `@vega-ui/widgets/color-swatch-picker` entry is removed.
