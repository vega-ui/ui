# ColorArea Styling

## Overview

The root draws the square from three layers: a black gradient upwards, a white gradient across, and `--color-area-hue`. `ColorAreaThumb` is a ring filled with `--color-area-color` at the point of `--color-area-x` and `--color-area-y`. `ColorAreaInput`s are visually hidden.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--color-area-size` | `ColorArea` | Width of the area; the height follows through `aspect-ratio: 1`. Defaults to `192px`. |
| `--color-area-thumb-size` | `ColorAreaThumb` | Diameter of the thumb. Defaults to `var(--spacing-10)`. |
| `--color-area-hue` | `ColorArea` | The pure hue behind the gradients. Set inline by the area. |
| `--color-area-color` | `ColorArea`, `ColorAreaThumb` | The current color. Set inline by the area. |
| `--color-area-x` | `ColorArea`, `ColorAreaThumb` | The saturation as a fraction from `0` to `1`. Set inline by the area. |
| `--color-area-y` | `ColorArea`, `ColorAreaThumb` | The brightness as a fraction from `0` to `1`. Set inline by the area. |

## Part-Level Variables

- `ColorArea`: `data-color-area` for your selectors; `border-radius: var(--radius-3)` and an inset `--separator-non-opaque` ring. In a right-to-left layout the white gradient runs to the left.
- `ColorAreaThumb`: positioned with `inset-inline-start` and `bottom` from `--color-area-x` and `--color-area-y`, with an inner ring of `--color-white` and an outer ring of `--separator-non-opaque` that keep it visible on any color.
- `ColorAreaInput`: visually hidden with `clip-path`; do not style it.

## State And Variant Interaction

- While its inputs are disabled, by `disabled` or a disabled `<fieldset>`, the area turns gray with `filter: grayscale(1)` and dims with `opacity: var(--disabled-opacity)`; select it with `[data-color-area]:has(input:disabled)`. Presses are ignored without any CSS.
- `[data-color-area]:has(input:focus-visible)` puts a `--focus-color` outline on the thumb.
- A `width` or `inline-size` on the root overrides `--color-area-size`; set both `width` and `height` for a rectangle.

## Examples

Stretch the area to its column with `style={{ width: '100%' }}`, or set `--color-area-size` in a class for a fixed size. A custom thumb can use `--color-area-x`, `--color-area-y` and `--color-area-color` from the root in your own CSS.

## Do Not Override

- `--color-area-hue`, `--color-area-color`, `--color-area-x` and `--color-area-y`: the area sets them inline on every change.
- The `background` of the root: the gradients are the picker.
- The focus outline of the thumb: it is the only visible focus of the area.
