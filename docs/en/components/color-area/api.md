# ColorArea API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | — | No | Disables both inputs of the area. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the area element. |
| `value` | `string` | — | No | Controlled color: a lowercase `#rrggbb`, like a native `<input type="color">`; `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`; or `color(display-p3 r g b)` with `colorSpace="display-p3"`; `''` for no color. Ignored inside a `ColorPicker` or `ColorField`, whose color the part changes. |
| `defaultValue` | `string` | `"#000000"` | No | Initial color for uncontrolled usage, in any format of `value`. Ignored inside a `ColorPicker` or `ColorField`. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the color in the format of `value` when the part changes it. Inside a `ColorPicker` or `ColorField` use their `onChangeValue`. |
| `alpha` | `boolean` | `false` | No | Whether the color has an alpha channel, like the `alpha` attribute of a native color input. Ignored inside a `ColorPicker` or `ColorField`. |
| `colorSpace` | `ColorInputSpace` | `"limited-srgb"` | No | Color space of the value and of the channels, like the `colorspace` attribute of a native color input. Ignored inside a `ColorPicker` or `ColorField`. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

`value`, `defaultValue`, `onChangeValue`, `alpha` and `colorSpace` work as on [`ColorPicker`](../color-picker/api.md) and only for an area outside a `ColorPicker`: the value is a lowercase `#rrggbb`, `#rrggbbaa` with `alpha`, or `color(display-p3 r g b)` with `colorSpace="display-p3"`; `defaultValue` is `'#000000'`, `alpha` is `false` and `colorSpace` is `'limited-srgb'` by default.

## Child Parts

- `ColorAreaThumb`: the visual point of the color.
- `ColorAreaInput`: a visually hidden native range input of one axis.

### `ColorAreaThumb`

<!-- AUTO-GENERATED:PART_API:ColorAreaThumb:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the thumb element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorAreaThumb:end -->

### `ColorAreaInput`

<!-- AUTO-GENERATED:PART_API:ColorAreaInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `axis` | `'x' \| 'y'` | — | Yes | The axis the input changes: `x` the saturation, `y` the brightness. |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref to the native `<input type="range">` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorAreaInput:end -->

`type`, `min`, `max`, `step`, `value` and `defaultValue` belong to the area: the input is always a `range` from `0` to `100` with a step of `1`.

## Types

- `ColorAreaProps`
- `ColorAreaThumbProps`
- `ColorAreaInputProps`

## State Model

- Inside a `ColorPicker` the area reads and changes the color of the picker; outside one it holds a color of its own with `value`, `defaultValue` and `onChangeValue`. The value is a lowercase `#rrggbb`, like a native `<input type="color">`, or `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`.
- The area changes two channels of the color: the saturation across, from `0` at the start to `100` at the end, and the brightness upwards, from `0` at the bottom to `100` at the top. The hue and the alpha stay; the background is the square of the hue.
- `ColorAreaInput axis='x'` holds the saturation and `axis='y'` the brightness, as whole percents from `0` to `100`. Changing one axis rounds the other to a whole percent too.
- A primary press moves the color to the point and focuses the saturation input; a drag follows the pointer, also outside the area, clamped to its edges. In a right-to-left layout the saturation grows to the left.
- The arrow keys, Page Up, Page Down, Home and End work on either input; see [Accessibility](./accessibility.md#keyboard-behavior). A value an assistive technology sets on an input changes its axis.
- Like a native range, a drag fires `input` on the inputs at every move and `change` once the pointer is released, only on the inputs whose axis moved; a key fires both on every step.
- The root gets `--color-area-x` and `--color-area-y`, the point as fractions from `0` to `1`, `--color-area-hue`, the pure hue, and `--color-area-color`, the color, as inline styles for `ColorAreaThumb` and your own CSS.
- `disabled` disables both inputs and the pointer; `disabled` on one `ColorAreaInput` overrides it for that input.
- The inputs submit their percent under a `name` you give them; to submit the color, keep it from `onChangeValue` and render a hidden input of your own, as in [Form/Integration](./examples.md#formintegration).
