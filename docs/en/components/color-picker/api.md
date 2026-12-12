# ColorPicker API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | No | Controlled color: a lowercase `#rrggbb`, like a native `<input type="color">`; `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`, kept as hex so a `ColorField` value equals its text; or `color(display-p3 r g b)` with `colorSpace="display-p3"`; `''` for no color. Any CSS color is read, like `red` or `oklch()`; a text that is not a color is black. |
| `defaultValue` | `string` | `'#000000'` | No | Initial color for uncontrolled usage, in any format of `value`. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the color in the format of `value` when a part changes it. |
| `alpha` | `boolean` | `false` | No | Whether the color has an alpha channel, like the `alpha` attribute of a native color input: the value carries it, and `ColorSlider channel="alpha"` changes it. Without it every color is opaque. |
| `colorSpace` | `ColorInputSpace` | `'limited-srgb'` | No | Color space of the value and of the channels, like the `colorspace` attribute of a native color input: `'limited-srgb'` gives hex values, `'display-p3'` gives `color(display-p3 …)` values with the wider gamut. |
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- The color parts documented on their own pages: [ColorArea](../color-area/api.md), [ColorSlider](../color-slider/api.md), [ColorSwatchPicker](../color-swatch-picker/api.md) and [ColorSwatch](../color-swatch/api.md).

## Types

- `ColorPickerProps`

## State Model

- The root owns one color, shared by every color part inside it. `value`, `defaultValue` and `onChangeValue` use a lowercase `#rrggbb`, like a native `<input type="color">`; `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`, kept as hex so a `ColorField` value equals its text; and with `colorSpace="display-p3"` `color(display-p3 r g b)`, plus ` / a` with `alpha` when the color is not opaque, like a native input. The `color()` components are rounded to six decimals, as in WebKit.
- The root reads any CSS color, like a native color input: a hex text, `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`, with or without `#`, a named color, `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()` and `color()` in any predefined color space. `calc()`, relative colors and `color-mix()` are not read. A color outside the gamut of `colorSpace` is clipped to it, and the root reports the color in its own format: `value='#F80'` shows `#ff8800`, and the next change reports a lowercase hex. A text that is not a color is black, and `''` is no color.
- `onChangeValue` fires when a part changes the color: a drag, a key or a picked swatch. Changing `value` from outside does not call it.
- `''` is no color. A `ColorSwatchPickerItem value=''` sets it and `onChangeValue` reports `''`; a `ColorSwatch` then draws no color, struck through, and the area and the sliders keep showing the last color. The next drag or key sets a color again. `value=''` from outside works the same way.
- Without `alpha` every color is opaque: the alpha of a given `#rrggbbaa` is dropped, and an alpha slider has nothing to change.
- The root keeps the hue and saturation that a gray or black loses. A brightness at `0`, or a saturation at `0`, keeps the other channels as they were, so moving back restores the same color; a value set from outside to a gray keeps the last hue too.
- `ColorPicker` renders no element and no input: it has no `name`, `disabled` or `required`. Submit the color through a hidden input of your own, and set `disabled` on each part.
- `ColorField` is also a `ColorPicker` for the parts inside it, so `ColorSwatch`, `ColorArea`, `ColorSlider` and `ColorSwatchPicker` work inside a `ColorField` as well.
