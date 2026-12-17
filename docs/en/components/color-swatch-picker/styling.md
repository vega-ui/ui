# ColorSwatchPicker Styling

## Overview

The root is a wrapping flex row of swatches. Every `ColorSwatchPickerItem` is a native input with `appearance: none`, drawn as a swatch of its color over a checkerboard, with a ring in its own color when checked. It is drawn by `ColorSwatch asChild`, so it carries the `ColorSwatch` class, sizes, `--color-swatch-br-ratio` and `data-empty`, and a swatch style you change for `ColorSwatch` changes the picker too.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--color-swatch-br-ratio` | `ColorSwatchPickerItem` | Corner rounding as a share of the swatch size: the border radius is the size times the ratio. `1`, the default, draws a circle; `0.25` a rounded square. Set it on the root to change every swatch. |
| `--color-swatch-color` | `ColorSwatchPickerItem` | The color of the swatch, set from its `value`. |
| `--color-swatch-size` | `ColorSwatchPickerItem` | Width and height of the swatch, set on the root from its `size`. |
| `--color-swatch-checker` | `ColorSwatchPickerItem` | Color of the checkerboard behind a translucent color. |
| `--color-swatch-ring` | `ColorSwatchPickerItem` | Color of the ring of a checked swatch: the swatch color, `--label-tertiary` for a "no color" swatch, or the error color when invalid. |

## Part-Level Variables

- `ColorSwatchPicker`: `display: flex`, `flex-wrap: wrap` and a `gap` of `--spacing-6`; set your own `gap` or a grid through `className` or `style`. It has `data-size` and sets `--color-swatch-size` for it; the swatch sizes are `xs` 20px, `sm` 24px, `md` 32px, `lg` 40px and `xl` 48px.
- `ColorSwatchPickerItem`: the variables above; it inherits `--color-swatch-size` from the root.

## State And Variant Interaction

- `:checked` draws a gap in `--background-color` and a ring in `--color-swatch-ring` around the swatch.
- `:focus-visible` draws the focus outline outside the ring, so a checked focused swatch shows both.
- `:disabled` dims the swatch with `opacity: var(--disabled-opacity)` and shows the `not-allowed` cursor.
- `data-empty` marks a "no color" swatch, `value=''`: it draws a diagonal `--label-tertiary` line over `--background-color` instead of the color, and its checked ring is `--label-tertiary`. Style `[data-empty]` to draw it differently.
- `aria-invalid='true'` or `:user-invalid` turns the ring of a checked swatch red and draws a 2px inset red line on every unchecked one, so a required picker with nothing picked shows the error too. Still show the error as text.

## Examples

Rounded squares for every swatch of a picker:

```tsx
<ColorSwatchPicker name='label' aria-label='Label color' style={{ '--color-swatch-br-ratio': 0.25 } as React.CSSProperties}>
  <ColorSwatchPickerItem value='#ff3b30' aria-label='Bug' />
  <ColorSwatchPickerItem value='#007aff' aria-label='Feature' />
</ColorSwatchPicker>
```

The same variable on a `ColorSwatch` keeps a preview swatch in the same shape. See [Edge](./examples.md#edge) for translucent rounded-square swatches.

## Do Not Override

- Do not hide the checked ring or the focus outline: they are the only signs of the picked and the focused swatch.
- Do not set `--color-swatch-color` yourself; it comes from `value`, and the value is what is submitted and compared.
- Do not shrink swatches below the `xs` size for touch screens.
