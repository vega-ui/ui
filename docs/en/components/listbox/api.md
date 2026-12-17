# Listbox API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `multiple` | `Multiple` | — | No | Allows selecting several options. Determines the structure of `value`: an array when true. |
| `value` | `Multiple extends true ? Value[] : Value \| null` | — | No | The currently selected value (controlled). Without `multiple`, `null` clears the selection, while `undefined` makes the list uncontrolled. |
| `defaultValue` | `NoInfer<ListboxValue<Value, Multiple>>` | — | No | The default selected value (uncontrolled). |
| `onChangeValue` | `(value: ListboxValue<Value, Multiple>) => void` | — | No | Callback fired when the selection changes. |
| `disabled` | `boolean` | `false` | No | Prevents interaction and removes the list from the tab order. |
| `size` | `OptionSize` | `'md'` | No | Visual size of the options. |
| `typeahead` | `boolean` | `true` | No | Enables moving to an option by typing the start of its label. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the listbox element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

### ListboxOption

- `value`: the value passed to `onChangeValue` when the option is selected. Required.
- `label`: plain text for typeahead, used instead of the text of the content.
- `disabled`: makes the option unavailable.
- `size`: overrides the size of the list.

### ListboxGroup

Groups related options like a native `optgroup`. Name it with `aria-labelledby` pointing to your heading, or with `aria-label`. `disabled` disables every option of the group like a disabled `optgroup`: the keyboard, typeahead and `Ctrl+A` skip them and a click does nothing. `useListboxContext().disabled` still reports the list.

### ListboxHiddenSelect

A visually hidden native `<select>` with the selection, for forms. It takes the attributes of a native `select` (`name`, `required`, `form`, `autoComplete`), is `multiple` with the list and disabled with it. A choice of the user, by a click or the keyboard, selects the new options in it and fires `input` and then `change`, after `onChangeValue`; without `multiple` every keyboard move fires them, like in a `select` with `size`. A parent that keeps its `value` still gets the events and the hidden select returns to its value, like a controlled native `select`. It holds an option with the label and the `disabled` of every `ListboxOption`, so browser autofill can fill it by value or by label; the list takes the filled values of enabled options and calls `onChangeValue`, without firing the events again.

### `ListboxOption`

<!-- AUTO-GENERATED:PART_API:ListboxOption:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `Value` | — | Yes | The value of this option, passed to the change callback when it is selected. |
| `label` | `string` | — | No | Plain text of this option, used instead of the text of its content for typeahead and as the text a Combobox writes into its input. |
| `autoFocus` | `boolean` | — | No | Makes this option the active one when the list shows or gets focus without one, like the `autofocus` element of a dialog: the first enabled option with it wins. In a Combobox it replaces an active option that left the list, never one the user moved to, so `Enter` right after typing picks it. The focus stays in the field. |
| `children` | `ReactNode` | — | No | The content displayed for this option. Can include text, icons, or complex markup. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the root div of the option. |
| `disabled` | `boolean` | — | No | Disables the entire Option. |
| `size` | `OptionSize` | — | No | Size of the option. Without it, the option takes the inherited `--option-size`, `--option-font-size` and `--option-line-height` of its list, and the `md` size otherwise. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:ListboxOption:end -->

### `ListboxGroup`

<!-- AUTO-GENERATED:PART_API:ListboxGroup:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | No | Disables every option of the group, like the `disabled` of a native `optgroup`. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the group element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:ListboxGroup:end -->

### `ListboxHiddenSelect`

<!-- AUTO-GENERATED:PART_API:ListboxHiddenSelect:start -->
Also accepts all `<select>` attributes.
<!-- AUTO-GENERATED:PART_API:ListboxHiddenSelect:end -->

## Types

- `ListboxProps<V, M>`: `V` is the type of the values, `M` is `true` with `multiple`
- `ListboxOptionProps<V>`
- `ListboxGroupProps`
- `ListboxHiddenSelectProps`
- `ListboxValue<V, M>`

## State Model

- The list owns the selection, the active option, and typeahead.
- When the active option is removed or disabled, the next enabled option becomes active, or the previous one when it was the last; like a native `select` that loses its selected option, this calls no `onChangeActive`.
- Without `multiple` the value is one option, and with `multiple` it is an array.
- Without `multiple` the selection follows the keyboard like in a native `select` with `size`: every move with the arrow keys, `Home`, `End`, `Page Up`, `Page Down` or typeahead selects the option it lands on and calls `onChangeValue`. Hover and the focus entering the list only change the active option. With `multiple` the keyboard moves only the active option, and `Space`, `Enter` or a click select.
