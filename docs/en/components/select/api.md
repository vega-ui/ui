# Select API

## Root API

`Select` is the root state container for the whole composition.


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | No | Whether the select is disabled. Prevents interaction and applies a disabled style. |
| `readOnly` | `boolean` | `false` | No | If true, the select cannot be changed but remains focusable. |
| `variant` | `SelectVariant` | `'field'` | No | Visual style variant for the select control. |
| `size` | `SelectSize` | — | No | Visual size of the select control and its options. Without it, the select takes the inherited `--select-*` and `--option-*` values of the field it is in, such as a PhoneField, and the `md` size otherwise. |
| `multiple` | `Multiple` | — | No | Allows selecting several options, like a native `select` with `multiple`. Determines the structure of `value`: an array when true. |
| `value` | `Multiple extends true ? Value[] : Value \| null` | — | No | The currently selected value (controlled). Without `multiple`, `null` clears the selection, while `undefined` makes the select uncontrolled. |
| `defaultValue` | `NoInfer<Multiple extends true ? Value[] : Value>` | — | No | The default selected value (uncontrolled). |
| `onChangeValue` | `(value: ListboxValue<Value, Multiple>) => void` | — | No | Callback fired when the selection changes. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the root element. |
| `open` | `boolean` | — | No | Controls the open state of the Select dropdown. When provided, the Select becomes a controlled component and relies on this value to determine whether the listbox is open or closed. |
| `onChangeOpen` | `(open: boolean) => void` | — | No | Callback fired when the open state changes. Called with the next open state (`true` or `false`) whenever the Select is opened or closed by user interaction. Useful for synchronizing the Select state with external logic. |
| `defaultOpen` | `boolean` | — | No | Sets the initial open state of the Select when used in uncontrolled mode. Applied only on the first render and ignored afterward. |
| `typeahead` | `boolean` | `true` | No | Enables moving to an option by typing the start of its label. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts API

## `SelectCombobox`

Visible trigger surface for the select.

<!-- AUTO-GENERATED:PART_API:SelectCombobox:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref to the underlying `<button>` element. Useful for focus management, positioning, and imperative access. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:SelectCombobox:end -->

- Typical children: `SelectValue`, `SelectIcon`
- Should remain inside `Select`

## `SelectValue`

Renders the selected value or placeholder.

<!-- AUTO-GENERATED:PART_API:SelectValue:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | — | No | Placeholder text shown when no option is selected. Displayed while the value is `null`, or `''` when no option has that value. Once a value is selected, the placeholder is replaced by the selected option’s content. |
| `children` | `ReactNode` | — | No | Content shown while an option is selected, in place of the copy of the selected option. Unlike the copy, it renders on the server. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref forwarded to the root span element. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:SelectValue:end -->

- Supports placeholder content
- May render custom children for richer selected-value UI
- With `multiple` it copies no option, so pass the summary as children, such as the labels joined with commas or `3 selected`; chips with remove buttons belong outside `SelectCombobox`, which is a `button`

## `SelectIcon`

Optional trigger icon. Pass the icon as its children, such as a chevron from any icon set; it takes `--select-icon-size` from the root unless it has its own `size`, and turns while `SelectCombobox`, its parent, has `aria-expanded="true"`; style the turn with `[aria-expanded='true'] > .myIcon`.

<!-- AUTO-GENERATED:PART_API:SelectIcon:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `IconSize` | — | No | Predefined size token for the icon. Can be overridden by explicit width and height. |
| `ref` | `Ref<SVGSVGElement>` | — | No | Ref to the SVG element |
| `strokeWidth` | `number` | — | No | Stroke thickness for SVG lines and shapes (in px or pt). |
| `children` | `ReactNode` | — | Yes | Icon content. Accepts: icons from `@vega-ui/icons`; custom inline SVG; third-party icon components (e.g. Lucide, Tabler) |

Also accepts all HTML attributes.
<!-- AUTO-GENERATED:PART_API:SelectIcon:end -->

- Usually rendered at the end of `SelectCombobox`
- Purely visual unless custom interaction is intentionally added

## `SelectListbox`

Container for registered options.

<!-- AUTO-GENERATED:PART_API:SelectListbox:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref to the listbox container element. Can be used for imperative access, for example measurements. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:SelectListbox:end -->

- Expected children: `SelectOption`
- Common place for scroll limits, search fields, and custom list layout
- Renders in the top layer via `popover="auto"` and handles focus management itself

## `SelectOption`

Selectable list item.

<!-- AUTO-GENERATED:PART_API:SelectOption:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | — | No | The content displayed for this option. Can include text, icons, or complex markup. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the root div of the option. |
| `value` | `Value` | — | Yes | The value of this option, passed to the change callback when it is selected. |
| `disabled` | `boolean` | — | No | Disables the entire Option. |
| `size` | `OptionSize` | — | No | Size of the option. Without it, the option takes the inherited `--option-size`, `--option-font-size` and `--option-line-height` of its list, and the `md` size otherwise. |
| `label` | `string` | — | No | Plain text of this option, used instead of the text of its content for typeahead and as the text a Combobox writes into its input. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:SelectOption:end -->

- `value` must be `string` or `number`
- Registers itself into the root option model
- Can render richer child content, but selection value remains scalar

## `SelectHiddenSelect`

Hidden native select element.

<!-- AUTO-GENERATED:PART_API:SelectHiddenSelect:start -->
Also accepts all `<select>` attributes.
<!-- AUTO-GENERATED:PART_API:SelectHiddenSelect:end -->

- Recommended for forms
- Helps with native submission and form tooling integration
- The same part as `ListboxHiddenSelect`: a pick of the user selects the new option in it and fires `input` and then `change`, after `onChangeValue`, so React `onChange` on the root or on a `<form>` fires like for a native `select`
- A parent that keeps its `value` still gets the events, and the hidden select returns to its value, like a controlled native `select`
- A change through `value`, `useSelectContext().changeValue` or a form reset fires nothing, like a property set by a script
- It is `multiple` with the root: a form submits every selected value under `name`, `required` makes an empty selection invalid, and a form reset restores `defaultValue`
- It holds an option with the label and the `disabled` of every `SelectOption`, so browser autofill can fill it by value or by label when it has an `autoComplete` such as `country` or `cc-exp-month`: the select takes the filled value and calls `onChangeValue` once, and ignores a value without an enabled option. Checked in Chromium; Firefox and Safari are not verified
- The browser marks an autofilled hidden select with `:autofill`, so `.mySelect:has(select:autofill) [role='combobox']` styles the trigger until the user picks another option

## Hooks

## `useSelectContext`

Advanced hook for custom wrappers around the shipped parts.

Returns the state of the root, controlled or not: `value` (an array with `multiple`), `multiple`, `open`, `disabled` and `readOnly`, with `changeValue(value)` and `changeOpen(open)`. They work like the parent changing a controlled `value` or `open`: an uncontrolled select takes the value or shows and hides its list and calls `onChangeValue` or `onChangeOpen`; a controlled one only calls the callback, and the parent decides. Like a native property setter, they fire no DOM events.

Use it only when the exported parts are insufficient for the desired composition.

## Types

| Type | Definition | Notes |
| --- | --- | --- |
| `SelectProps<V extends string \| number = string, M extends boolean = false>` | Root prop type | `V` is the type of the values, `M` is `true` with `multiple`. |
| `SelectSize` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| string` | Visual size token. |
| `SelectVariant` | `'inline' \| 'field' \| string` | Visual trigger variant. |

## State Model

- Selected value can be controlled with `value` or uncontrolled with `defaultValue`.
- Open state can be controlled with `open` or uncontrolled with `defaultOpen`.
- The list is a native `popover="auto"`, so a close made by the browser (outside click, `Escape`, another popover opening) is final: a controlled list stays hidden until `open` changes, so set `open={false}` in `onChangeOpen`. A close after a choice is a request a controlled parent can turn down.
- A `disabled` or `readOnly` select never shows its list, like a native `<select>`: `defaultOpen` and `open` wait until it is enabled, and an open list hides when the select becomes disabled or read-only.
- Keyboard navigation, the active option, and typeahead are managed by the root.
- `value={null}` clears a controlled value, while `undefined` makes the select uncontrolled.
- With `multiple` the value is an array, `[]` when nothing is selected. `Enter`, `Space` and a click toggle an option and leave the list open; `Tab`, `Escape`, `Alt+ArrowUp` and an outside click close it.
- `multiple` is read once: to switch it on a mounted select, remount it with `key={String(multiple)}` and convert the value yourself.
- `typeahead={false}` is recommended when an actual text input is rendered inside the listbox.

## Integration Notes

- Use `SelectHiddenSelect` when the value should participate in native form submission or a form library listens to `change`.
- The listbox renders in the top layer, so `overflow`, transforms, and modal dialogs do not clip or cover it.
- Avoid object values. The public API is built for `string` and `number` values only.
