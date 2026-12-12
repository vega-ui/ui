---
"@vega-ui/react": patch
---

The docs of `SliderThumb` `index` and of `Slider` say that several thumbs need an array in `defaultValue` or `value`: without one the slider has a single number, and a thumb past the end of the value is not tracked.
