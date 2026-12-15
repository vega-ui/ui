# TokenGroup API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `selection` | `Selection` | `'none'` | No | Whether tokens can be selected: one, several or none. Determines the structure of `value`: an array for `'multiple'`. |
| `value` | `TokenGroupValue<Selection>` | — | No | The selected value (controlled). `null` clears a single selection. |
| `defaultValue` | `NoInfer<TokenGroupValue<Selection>>` | — | No | The selected value on mount (uncontrolled). |
| `onChangeValue` | `(value: TokenGroupValue<Selection>) => void` | — | No | Callback fired when the selection changes. |
| `size` | `TokenSize` | `'md'` | No | Size of the tokens. |
| `disabled` | `boolean` | `false` | No | Prevents selecting and removing tokens and removes the group from the tab order. |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the `<div role="grid">` element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

- A `role="grid"` `<div>`; name it with `aria-label` or `aria-labelledby`.
- Without `selection`, the tokens have no `aria-selected`, and Space, Enter and a click select nothing.

## Child Parts

- `TokenList`: the one row of the grid, which holds the tokens.
- `Token`: a token, a cell of the row.
- `TokenRemove`: the button that removes its token.

### `TokenList`

<!-- AUTO-GENERATED:PART_API:TokenList:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLUListElement>` | — | No | Ref forwarded to the `<ul role="row">` element. |

Also accepts all `<ul>` attributes.
<!-- AUTO-GENERATED:PART_API:TokenList:end -->

### `Token`

<!-- AUTO-GENERATED:PART_API:Token:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | Yes | The value the token stands for, unique in its TokenGroup. |
| `disabled` | `boolean` | — | No | Prevents selecting and removing the token; the arrow keys skip it. |
| `ref` | `Ref<HTMLLIElement>` | — | No | Ref forwarded to the `<li role="gridcell">` element. |

Also accepts all `<li>` attributes.
<!-- AUTO-GENERATED:PART_API:Token:end -->

- Every token needs its own `value`, the key of the token.
- `disabled` on a token disables only that token and its `TokenRemove`; `disabled` on the group disables all of them.

### `TokenRemove`

<!-- AUTO-GENERATED:PART_API:TokenRemove:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `className` | `string` | — | No | Optional custom CSS class for the button element. Useful for design system overrides or scoped styles. |
| `aria-label` | `string` | — | Yes | Defines a string value that labels the current element. |
| `children` | `ReactNode` | — | No | Content of the button — text, icon, or any React node. |
| `asChild` | `boolean` | — | No | When true, renders the button as a child component using `Slot` (e.g., from Radix UI). Enables polymorphic rendering — useful for making the button act as a link or custom tag. |
| `ref` | `Ref<HTMLButtonElement>` | — | No | Ref forwarded to the native `<button>` element. Allows direct DOM access for focus management or measuring. |
| `disabled` | `boolean` | — | No | Disables the button when true. Prevents user interaction and applies a visually disabled state. With `asChild` it is set on the child, like any other prop; a link has no `disabled`, so give it `aria-disabled` and no `href` instead. |

Also accepts all `<button>` attributes.
<!-- AUTO-GENERATED:PART_API:TokenRemove:end -->

- Its type requires `aria-label` or `aria-labelledby`.
- It has `tabIndex={0}` in the token holding the Tab stop of the group and `-1` in the others, so Tab reaches only the button of that token. Delete and Backspace on the token press it too.

## Types

- `TokenGroupProps<Selection>`
- `TokenListProps`
- `TokenProps`
- `TokenRemoveProps`
- `TokenGroupValue<Selection>`: `string[]` for `multiple`, `string | null` otherwise, the type `onChangeValue` gets
- `TokenSelection`: `'none' | 'single' | 'multiple'`
- `TokenSize`: `'sm' | 'md' | 'lg'`

## State Model

- The tokens themselves are yours: the group renders the `Token` elements you pass and keeps no list of values. Removing a value means removing its `Token`.
- Uncontrolled selection: `defaultValue` sets it on mount, and the group keeps it.
- Controlled selection: `value` sets it, and `onChangeValue` reports the selection a click, Space or Enter asks for. Without an update from the parent, the group stays as `value` says.
- `selection='single'`: the value is the `value` of the selected token or `null`. A press on another token replaces it; a press on the selected token changes nothing.
- `selection='multiple'`: the value is an array of the values of the selected tokens. A press adds or removes the value of the token, and Shift with an arrow key adds the token the focus moves to.
- A selected value whose token is removed stays in the value until you take it out.
- The group keeps which token had the focus, for the Tab stop and for moving the focus once that token is removed.

## Integration Notes

- The group renders no hidden inputs: a form does not submit its tokens. Keep the values in state and send them yourself, or render hidden inputs next to the group.
- `TokenRemove` passes `type="button"`, so it never submits a form around the group.
- `@vega-ui/widgets/token-group` exports `tokenGroupWidget`, the framework-free behavior of the group.
