# ColorSwatch Styling

## Overview

`ColorSwatch` is one surface with a size, a corner rounding, the color, and a checkerboard under it. `ColorSwatchPicker` draws its swatches with the same variables.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--color-swatch-size` | `ColorSwatch` | Width and height. Set by `size`: `xs` 20px, `sm` 24px, `md` 32px, `lg` 40px, `xl` 48px. Without `size` it is inherited from a `ColorSwatchPicker`, and is 32px otherwise. |
| `--color-swatch-br-ratio` | `ColorSwatch` | Corner rounding as a share of the size: `border-radius` is the size times the ratio. Defaults to `1`, a circle; `0.25` makes a rounded square. |
| `--color-swatch-checker` | `ColorSwatch` | Color of the dark squares of the checkerboard. Defaults to `--fills-secondary`. |
| `--color-swatch-color` | `ColorSwatch` | The shown color, set inline from `color` or the enclosing picker. Use `color` instead of overriding it. |

## Part-Level Variables

- `ColorSwatch`: owns the whole surface; the inner border is `--separator-non-opaque`.

## State And Variant Interaction

- `size` sets `--color-swatch-size` through `data-size`, and the rounding scales with it. Without `size` the swatch has no `data-size` and reads the inherited `--color-swatch-size`, so setting it on a container sizes every swatch inside it.
- `--color-swatch-br-ratio` is read from the swatch or inherited, so setting it on a container rounds every swatch inside it, also the swatches of a `ColorSwatchPicker`.
- A translucent color shows the checkerboard; an opaque one hides it.
- No color, `''`, sets `data-empty` on the element: the swatch draws a diagonal `--label-tertiary` line over `--background-color` instead of the color and the checkerboard. Style `[data-empty]` to draw it differently.

## Examples

A rounded square, inline:

```tsx
<ColorSwatch size='lg' style={{ '--color-swatch-br-ratio': 0.25 } as React.CSSProperties} />
```

A size between the built-in steps, and rounded squares for a whole palette, in your CSS:

```css
.paletteSwatch {
  --color-swatch-size: var(--spacing-14);
}

.palette {
  --color-swatch-br-ratio: 0.25;
}
```

A swatch without `size` has no size rule of its own, so your variable wins in any order. With `size`, load your CSS after the library CSS, or set the variable inline.

## Do Not Override

- Do not remove the inner border: it keeps white swatches visible on a light surface and black ones on a dark surface.
- Do not override `--color-swatch-color` in CSS; pass `color`.
- Do not hide the checkerboard behind a translucent color: it is how users see the opacity.
