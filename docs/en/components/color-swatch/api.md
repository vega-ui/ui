# ColorSwatch API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `color` | `string` | — | No | The color to show, any CSS color, or `''` for no color, drawn struck through. Defaults to the color of the enclosing `ColorPicker` or `ColorField`, no color while their value is `''`, otherwise black. |
| `size` | `ColorSwatchSize` | — | No | Size of the swatch. Without it, the swatch takes the inherited `--color-swatch-size` of a `ColorSwatchPicker`, and the `md` size otherwise. |
| `ref` | `Ref<HTMLElement>` | — | No | Ref to the swatch element (`<span>`, or the child element with `asChild`). |
| `asChild` | `boolean` | — | No | Draws the swatch on its only child instead of a `<span>`, such as a link, a button or a native radio button. |

Also accepts all HTML attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

`ColorSwatch` does not expose public child parts.

## Types

- `ColorSwatchProps`
- `ColorSwatchSize`: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`, or a string of your own with styles for `[data-size='…']`

## State Model

- `ColorSwatch` is stateless. Without `color` it reads the color of the nearest enclosing `ColorPicker` or `ColorField` and follows it as it changes.
- Inside a `ColorPicker` it shows the color in the format of the picker, `#rrggbb`, `#rrggbbaa` or `color(display-p3 …)`; outside a picker or a field it is black.
- `''` is no color: `color=''`, or a `ColorPicker` or `ColorField` whose value is `''`, such as a field while the typed text is not a whole color, or a picker after a "no color" swatch. The swatch then draws a diagonal line over the background instead of the color and gets `data-empty`.
- `color` takes any CSS color, also named colors, `oklch()` and custom properties such as `var(--color-blue-500)`, and wins over the color of an enclosing picker.
- The color is set inline as `--color-swatch-color`. `size` is reflected as `data-size` when it is passed, and no color as `data-empty`, for styling. Without `size` the swatch takes the inherited `--color-swatch-size` of an enclosing `ColorSwatchPicker`, and is `md` otherwise.
