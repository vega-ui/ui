---
'@vega-ui/widgets': patch
'@vega-ui/react': patch
---

- `@vega-ui/widgets/slider`: the root, thumb and input parts select the declared options, so a new callback from the parent no longer renders them again.
- `Slider` no longer renders `SliderTrack`, `SliderRange` and `SliderThumbIndicator` when a thumb moves: the values of the thumbs left the internal context, and `useSliderThumbContext` reads the value of its thumb from the slider.
