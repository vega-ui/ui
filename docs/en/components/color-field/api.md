# ColorField API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | No | Controlled color as a lowercase hex: `#rrggbb`, like the value of a native `<input type="color">`, or `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`, so the value equals the typed text and what the form submits. It is `''` while the typed text is not a whole color. Any CSS color is read, like `red` or `oklch()`; a text that is not a color is taken as `''`, like a native input sanitizes its value, without calling `onChangeValue`. |
| `defaultValue` | `string` | `''` | No | Initial color for uncontrolled usage, any CSS color; a text that is not a color is taken as `''`. |
| `onChangeValue` | `(value: string) => void` | — | No | Called with the color, or `''`, when the typed or picked color changes. |
| `alpha` | `boolean` | `false` | No | Takes eight digits, the last two the alpha, like the `alpha` attribute of a native color input. Six digits are then opaque. |
| `disabled` | `boolean` | — | No | Disables the input and the trigger. |
| `readOnly` | `boolean` | — | No | Makes the input read-only: the color can be selected and copied but not changed, neither typed nor picked. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to wrapper element Useful for programmatic control, focus, or integration. |
| `size` | `TextFieldSize` | — | No | Visual size of the text field. Affects padding, font size, and overall height. 'sm': Compact input; 'md': Default; 'lg': Spacious layout |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `ColorFieldInput`: the typed entry surface.
- `ColorFieldTrigger`: optional button that opens the picker popover.

### `ColorFieldInput`

<!-- AUTO-GENERATED:PART_API:ColorFieldInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the underlying native `<input>` element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorFieldInput:end -->

### `ColorFieldTrigger`

<!-- AUTO-GENERATED:PART_API:ColorFieldTrigger:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | When true, renders the button as a child component using `Slot` (e.g., from Radix UI). Enables polymorphic rendering — useful for making the button act as a link or custom tag. |
| `size` | `ButtonSize` | — | No | Defines the size of the button. Affects padding, font size, and overall dimensions. Without it the button follows the size of the group around it, `'md'` outside one. |
| `variant` | `ButtonBaseVariant` | — | No | Defines the visual style of the button, affecting color schemes and emphasis. Without it the button follows the variant of the group around it, `'primary'` outside one. |
| `appearance` | `ButtonBaseAppearance` | — | No | Adjusts the button's structural appearance (background, border, etc.). |
| `disabled` | `boolean` | — | No | Disables the button when true. Prevents user interaction and applies a visually disabled state. With `asChild` it is set on the child, like any other prop; a link has no `disabled`, so give it `aria-disabled` and no `href` instead. |
| `className` | `string` | — | No | Optional custom CSS class for the button element. Useful for design system overrides or scoped styles. |
| `children` | `ReactNode` | — | No | Content of the button — text, icon, or any React node. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native `<button>` element. Allows direct DOM access for focus management or measuring. |
| `square` | `false` | — | No | Makes the button a square as wide as it is high, for a single icon. Name it with `aria-label` or `aria-labelledby`. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:ColorFieldTrigger:end -->

## Types

- `ColorFieldProps`
- `ColorFieldInputProps`
- `ColorFieldTriggerProps`

## State Model

- The root owns the color shared by the input and the parts in the popover. `value` and `onChangeValue` use a lowercase `#rrggbb`, like a native `<input type="color">`, or `#rrggbbaa` with `alpha`, where a native input gives `color(srgb r g b / a)`: the value stays hex so it equals the typed text and what the form submits. `defaultValue` and `value` read any CSS color, like `red` or `oklch()`, and show it as that hex.
- `ColorFieldInput` masks the text: it starts with `#`, keeps only hex digits, lowercases them and cuts them at six, or eight with `alpha`. A paste with or without `#` works the same, and any other pasted CSS color, like `rgb()`, `oklch()`, `color()` or `red`, replaces the whole field with its hex. A pasted text of hex digits only, like `bad`, stays digits. The input still fires its own `onChange` and `onInput`.
- While the text is empty or not a whole color, the value is `''`. A short `#f80`, or `#f80c` with `alpha`, is expanded to six or eight digits when the focus leaves the input.
- The root is also a `ColorPicker` in sRGB for the parts inside it. A `ColorSwatch` shows the color, struck through as no color while the value is `''`. A `ColorArea`, `ColorSlider` or `ColorSwatchPicker` in the popover changes it: the pick is written into the input with an `input` event at every step, and `change` fires when the part commits it, like a native color input fires it once the user is done: once a drag is released, on every key step, like a native range, and on a picked swatch. The popover stays open. A "no color" `ColorSwatchPickerItem value=''` clears the input, and the value is `''`.
- `readOnly` and `disabled` on the root are mirrored to the input like the native attributes. A read-only field still opens the popover to show the color, but a pick does not change it; a disabled field disables the trigger too and is not submitted.
- `ColorFieldInput` submits the shown text under its `name`, which is the hex itself once it is a whole color.
- The field marks an edit of the user as `DateField` does: leaving the input after changing its text fires `change` and sets `data-user-edited`, and a form reset restores `defaultValue` unless the field is controlled.
