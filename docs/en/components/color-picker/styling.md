# ColorPicker Styling

## Overview

`ColorPicker` renders no element, so it has no styles of its own: the layout around the parts is your markup, and each part has its own styling contract.

## Public CSS Variables

`ColorPicker` has no CSS variables of its own; see the variables of each part below.

## Part-Level Variables

- `ColorArea`: `--color-area-size`, the side of the square, and the hue gradient; see [ColorArea Styling](../color-area/styling.md).
- `ColorSlider`: the `Slider` contract, with the gradient of its channel on `ColorSliderTrack`; see [ColorSlider Styling](../color-slider/styling.md).
- `ColorSwatch` and `ColorSwatchPicker`: `--color-swatch-size` and `--color-swatch-br-ratio`, and `data-empty` on a swatch of no color; see [ColorSwatch Styling](../color-swatch/styling.md).

## State And Variant Interaction

- The parts follow the color: the area draws the square of the current hue, the sliders draw the gradient of their channel through the current color, and the swatch and the thumbs fill with it. While the value is `''` the swatch is struck through and the other parts keep the last color.
- With `colorSpace="display-p3"` the gradients are drawn in Display P3, so they reach colors outside sRGB on wide-gamut screens.
- A disabled `ColorArea` turns gray and dims.

## Examples

Lay out the parts with your own grid or flex markup and token spacing, as in [Minimal Composition](./index.md#minimal-composition). Make the area as wide as its column with `style={{ width: '100%' }}`, and a slider fill a row with `style={{ flex: 1 }}`.

## Do Not Override

- Do not hide the thumbs' borders: they keep the thumb visible over any color.
- Do not restyle the parts here; use the contract of each part.
- Do not give a tool button next to the slider, such as a pick from the screen, a filled secondary look; keep it ghost or transparent.
