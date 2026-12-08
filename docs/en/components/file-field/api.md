# FileField API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | — | No | Disables the input, its trigger, the clear button and a FileTarget inside it, like a native `disabled` file input. |
| `onChangeFiles` | `(files: readonly File[]) => void` | — | No | Called with the files of the input when the user chooses them, and with none when a form reset empties it. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the root element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `FileFieldTrigger`: the `<label>` around the input, styled like a Button.
- `FileFieldInput`: the native file input.
- `FileFieldValue`: the names of the files, or a placeholder.
- `FileFieldClear`: the button that empties the input.

### `FileFieldTrigger`

<!-- AUTO-GENERATED:PART_API:FileFieldTrigger:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `ButtonSize` | `the size of the TextField around it, otherwise 'md'` | No | Size of the trigger, on the scale of Button. |
| `variant` | `ButtonBaseVariant` | `'primary'` | No | Color of the trigger, like the `variant` of Button. |
| `appearance` | `ButtonBaseAppearance` | `'fill'` | No | Fill of the trigger, like the `appearance` of Button. |
| `square` | `boolean` | — | No | Makes the trigger a square as wide as it is high, for a single icon. Name the FileFieldInput inside it with `aria-label`. |
| `ref` | `Ref<HTMLLabelElement>` | — | No | Ref forwarded to the label element. |

Also accepts all `<label>` attributes.
<!-- AUTO-GENERATED:PART_API:FileFieldTrigger:end -->

### `FileFieldInput`

<!-- AUTO-GENERATED:PART_API:FileFieldInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the input element. |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:FileFieldInput:end -->

### `FileFieldValue`

<!-- AUTO-GENERATED:PART_API:FileFieldValue:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | — | No | Text shown while the input holds no files, like "No file chosen". It is marked with `data-placeholder`. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref forwarded to the value element. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:FileFieldValue:end -->

### `FileFieldClear`

<!-- AUTO-GENERATED:PART_API:FileFieldClear:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `asChild` | `boolean` | — | No | When true, renders the button as a child component using `Slot` (e.g., from Radix UI). Enables polymorphic rendering — useful for making the button act as a link or custom tag. |
| `size` | `ButtonSize` | — | No | Defines the size of the button. Affects padding, font size, and overall dimensions. |
| `variant` | `ButtonBaseVariant` | — | No | Defines the visual style of the button, affecting color schemes and emphasis. |
| `appearance` | `ButtonBaseAppearance` | — | No | Adjusts the button's structural appearance (background, border, etc.). |
| `disabled` | `boolean` | — | No | Disables the button when true. Prevents user interaction and applies a visually disabled state. Not applied with `asChild`: the child element owns its disabled state, for example, `aria-disabled` or a link without `href`. |
| `className` | `string` | — | No | Optional custom CSS class for the button element. Useful for design system overrides or scoped styles. |
| `children` | `ReactNode` | — | No | Content of the button — text, icon, or any React node. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native `<button>` element. Allows direct DOM access for focus management or measuring. |
| `square` | `false` | — | No | Makes the button a square as wide as it is high, for a single icon. Name it with `aria-label` or `aria-labelledby`. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:FileFieldClear:end -->

## Types

- `FileFieldProps`
- `FileFieldTriggerProps`
- `FileFieldInputProps`: the props of `<input>` without `type`, `value` and `defaultValue`
- `FileFieldValueProps`
- `FileFieldClearProps`: the props of [Button](../button/api.md)

## State Model

- The input is the source of truth: it holds the files, submits them and clears them on form reset. `FileField` reads them and reports them with `onChangeFiles` when the user chooses files, when a FileTarget inside the field puts files into the input, when the user clears it, and with `[]` when a form reset empties it.
- A drop or a paste on a [FileTarget](../file-target/) inside the field writes the files it accepts into the input and dispatches `input` and `change`; the FileTarget reports the rest with its `onRejectFiles`. It follows `accept` and `multiple` of the input: it accepts the files `accept` matches, and none when the input takes one file and several come.
- `FileFieldClear` empties the input, dispatches `input` and `change`, reports `[]` and moves the focus to the input. A custom `onClick` runs first; `event.preventDefault()` in it keeps the files.
- There is no controlled `files` or `defaultFiles`, and no removal of one file: a native file input can only be filled by the user and emptied. Files the user removes one by one live in your state, see [Patterns](./patterns.md#attachments-uploaded-at-once).

## Integration Notes

- `name` on `FileFieldInput` submits the files with the form; `new FormData(form).getAll(name)` returns them.
- Set the encoding of a form that posts to a server: `<form method='post' encType='multipart/form-data'>`.
- To check the files, read them in `onChangeFiles` and call `setCustomValidity` on the input through its `ref`: the form then blocks the submit and shows the message on the input, like for any native field.
- `formatFileSize(bytes, locale)` of `@vega-ui/i18n` formats a size for a list of your own, like `1.2 MB`.
