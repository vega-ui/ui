# ColorSlider Styling

## Overview

`ColorSlider` keeps the styling contract of [`Slider`](../slider/styling.md): `size` sets `--slider-size`, and the thumb size and the hover, active, focus and disabled states work the same. The root sets the gradient and the color as variables, `ColorSliderTrack` paints the gradient over a checkerboard, and `ColorSliderThumb` fills the handle with the color.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--slider-size` | track, thumb | Base visual scale, the track thickness; set by `size`. |
| `--slider-thumb-size` | root, thumb | Thumb size, `--slider-size * 3` by default; also the root thickness. |
| `--slider-br-ratio` | `ColorSliderTrack` | Border-radius ratio of the track. |
| `--slider-thumb-bw-ratio` | `ColorSliderThumb` | Width of the ring around the color relative to the thumb size, `0.15`. |
| `--slider-thumb-border-color` | `ColorSliderThumb` | Color of the ring: `--color-white` at rest, on hover and while pressed, with an outer `--separator-non-opaque` line that keeps the thumb visible on any color. |
| `--color-slider-checker` | `ColorSliderTrack` | Color of the dark squares of the checkerboard, `--fills-secondary`. |
| `--focus-color` | thumb focus | Focus outline. |

## Part-Level Variables

### Root

`ColorSlider` sets `--color-slider-stops`, the color stops of the gradient of the channel, and `--color-slider-color`, the current color. Both change with the color; read them in your own parts, do not set them. The root also has `data-channel` with its `channel`, to style the slider of one channel.

### Track

`ColorSliderTrack` paints `linear-gradient(var(--color-slider-direction), var(--color-slider-stops))` over the checkerboard, with a 1px inset line of `--separator-non-opaque`. `--color-slider-direction` is `to right`, `to left` in a horizontal RTL slider, and `to top` in a vertical one, so the gradient always runs from the minimum to the maximum of the channel.

### Thumb

`ColorSliderThumb` paints `--color-slider-color` over `--color-white`, so a translucent color looks the same in both themes, without the checkerboard. It is a `SliderThumbIndicator`: change its size with `--slider-thumb-size`, not with `width` and `height`.

## State And Variant Interaction

- `size` maps to `--slider-size`, like `Slider`.
- `disabled` turns the slider gray with `filter: grayscale(1)` and dims it with `--disabled-opacity` like any `Slider`, as a disabled `ColorArea` looks.
- `orientation='vertical'` turns the gradient to run from the bottom up.

## Examples

`size='lg'` gives the thick track of a pro picker, as in [Layout/Overlay](./examples.md#layoutoverlay). For a checkerboard closer to the page, set `--color-slider-checker` on the track:

```tsx
import { CSSProperties } from 'react';
import { ColorSliderTrack } from '@vega-ui/react';

const checker = { '--color-slider-checker': 'var(--fills-tertiary)' } as CSSProperties;

<ColorSliderTrack style={checker} />;
```

## Do Not Override

- Do not set `background` on `ColorSliderTrack`: it is the gradient of the channel.
- Do not set `--color-slider-stops` or `--color-slider-color`: the root rewrites them on every change.
- Do not hide the ring of `ColorSliderThumb`: without it a thumb on a matching color disappears.
