# Color inputs

Use this page when the product stores a color and the main choice is between picking from a palette, typing a hex and editing the color freely.

## Quick Decision Rules

- Use [ColorSwatchPicker](../components/color-swatch-picker/) when users pick from a fixed palette, like an accent color in a profile or the color of a label.
- Use [ColorField](../components/color-field/) for one color in a form-like field, typed as a hex and optionally picked in a popover.
- Use [ColorPicker](../components/color-picker/) to give several color parts one color: an area, sliders and presets.
- Use [ColorArea](../components/color-area/) for the saturation and brightness of a hue, usually with a hue [ColorSlider](../components/color-slider/).
- Use [ColorSlider](../components/color-slider/) for one channel, like the opacity of an overlay or the hue of a theme.
- Use [ColorSwatch](../components/color-swatch/) to show a color without changing it.

## By Data Shape

- One color from a palette: [ColorSwatchPicker](../components/color-swatch-picker/)
- Several colors from a palette: [ColorSwatchPicker](../components/color-swatch-picker/) with `multiple`
- One free color in a form: [ColorField](../components/color-field/)
- One free color edited visually: [ColorPicker](../components/color-picker/) with [ColorArea](../components/color-area/) and [ColorSlider](../components/color-slider/)
- One channel: [ColorSlider](../components/color-slider/); a typed number goes through a [NumberField](../components/number-field/), as in [Opacity In Percent](../components/color-field/patterns.md#opacity-in-percent)

## Common Misclassifications

- Do not build a free picker when the design system allows only a few colors; a palette is a [ColorSwatchPicker](../components/color-swatch-picker/).
- Do not use [ColorSwatch](../components/color-swatch/) as a button: it is decorative; a pickable swatch is a [ColorSwatchPickerItem](../components/color-swatch-picker/).
- Do not use a plain [TextField](../components/text-field/) for a hex: [ColorField](../components/color-field/) masks it, expands `#f80` and reports an incomplete color as invalid.

## Start Here

- Profile and theme settings: [ColorSwatchPicker](../components/color-swatch-picker/)
- Brand and design tools: [ColorField](../components/color-field/), [ColorPicker](../components/color-picker/)
- Overlays and opacity: [ColorSlider](../components/color-slider/) with `channel="alpha"`
