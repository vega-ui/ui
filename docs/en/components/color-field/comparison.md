# ColorField Comparison

## Quick Decision Rule

Use `ColorField` when the value is one color in a form and users should be able to type the hex, pick the color, or both.

## `ColorField` vs `<input type="color">`

Use `ColorField` when users type or paste hex codes, when the picker must match your design system, or when the color needs alpha in every browser.

Use a native `<input type="color">` when the system picker is enough and typing is not needed.

Main trade-off: both hold the same lowercase `#rrggbb`, and `ColorField` follows the native input in `alpha`, `disabled`, `readOnly` and form reset. But the native input has no text to type, opens a different picker in every browser and operating system, and is always valid, while `ColorField` can hold an incomplete text, which is `''` and invalid.

## `ColorField` vs `ColorPicker`

Use `ColorField` for a form row: a compact input with the picker behind a button.

Use [`ColorPicker`](../color-picker/index.md) for an always-visible editor, like a theme builder or a design tool panel.

Main trade-off: `ColorField` adds typing, validation and a popover, while a `ColorPicker` keeps every control on screen. The parts are the same: a `ColorField` is a `ColorPicker` for the parts inside it.

## `ColorField` vs `ColorSwatchPicker`

Use `ColorField` when any color is allowed.

Use [`ColorSwatchPicker`](../color-swatch-picker/index.md) when the design system allows only a few colors.

Main trade-off: a free color gives freedom, while a palette keeps colors consistent and accessible. A `ColorSwatchPicker` of presets also fits inside the popover of a `ColorField`.

## `ColorField` vs `TextField`

Use `ColorField` for a hex color.

Use [`TextField`](../text-field/index.md) for other color notations your app parses itself, like `rgb()` or a design token name.

Main trade-off: `ColorField` masks, expands `#f80` and validates the hex, while a `TextField` takes any text.

## Choose This Component When

- The value is one color, stored as a hex.
- Users copy and paste hex codes from design tools.
- The control belongs in a form row, a settings panel or a toolbar.

## Do Not Choose This Component When

- Only a few colors are allowed; use `ColorSwatchPicker`.
- The color needs a wide-gamut `color(display-p3 …)` value; `ColorField` is sRGB only, so use a `ColorPicker` with `colorSpace="display-p3"`.
- The color should be edited on an always-visible surface; use `ColorPicker`.
