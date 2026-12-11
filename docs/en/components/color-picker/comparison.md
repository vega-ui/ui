# ColorPicker Comparison

## Quick Decision Rule

Use `ColorPicker` when several color parts, an area, sliders or swatches, should change one color together.

## `ColorPicker` vs `ColorField`

Use `ColorPicker` for a visual picker that is always on screen or sits in a popover of your own, without a typed hex.

Use `ColorField` for a form field where users type or paste a hex color, optionally with a picker in a popover behind `ColorFieldTrigger`.

Main trade-off: `ColorField` is a text input that submits its text, while `ColorPicker` is a composition with no input and no submission of its own.

## `ColorPicker` vs `<input type="color">`

Use `ColorPicker` when the picker must look the same in every browser, sit inline on the page, show presets or an alpha channel, or match your product.

Use a native `<input type="color">` when the browser's own dialog is enough.

Main trade-off: the native input brings the platform dialog for free, but its look differs in every browser; `ColorPicker` uses the same `alpha` and `colorspace` options and the same value format, except a color with alpha in sRGB, which stays `#rrggbbaa` where the native input gives `color(srgb r g b / a)`, with parts you compose.

| Native `<input type="color">` | `ColorPicker` |
| --- | --- |
| `value`, `defaultValue` | `value`, `defaultValue`, in the same format, but `#rrggbbaa` for an sRGB color with alpha |
| `input` and `change` events | `onChangeValue` |
| `alpha` attribute | `alpha` prop |
| `colorspace` attribute | `colorSpace` prop |
| The browser's picker dialog | Your own parts: `ColorArea`, `ColorSlider`, `ColorSwatchPicker` |
| The eye dropper inside the dialog, in some browsers | A button of your own that calls the browser's `EyeDropper`, in Chromium-based browsers |
| Always a color | A color, or `''` for no color from a "no color" swatch |
| `name`, `disabled`, `required` | Not on the root: a hidden input of your own, and `disabled` on each part |

## `ColorPicker` vs a single color part

Use one part on its own, such as a `ColorSwatchPicker` of brand colors or one `ColorSlider`, when users only need that one control: every part holds a color of its own outside a `ColorPicker`.

Use `ColorPicker` when two or more parts change the same color.

Main trade-off: a single part needs no root, while `ColorPicker` keeps several parts and the hue through gray in sync.

## Choose This Component When

- Users pick a color visually, with an area or sliders.
- Presets, sliders and a pick from the screen should work on the same color.
- The color needs an alpha channel or the Display P3 gamut.

## Do Not Choose This Component When

- The value is a hex text typed in a form field; use `ColorField`.
- Users pick one of a few fixed colors; use `ColorSwatchPicker` alone.
- The browser's own color dialog is good enough; use `<input type="color">`.
