# Switch API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `SwitchVariant` | `'primary'` | No | Visual variant of the checkbox, for theme or context switching. |
| `size` | `SwitchSize` | `'md'` | No | Size of the checkbox input and its visual marker. |
| `ref` | `Ref<HTMLLabelElement>` | — | No | Ref to the native label element, or to the child element with `asChild`. |
| `asChild` | `boolean` | — | No | Renders the switch as its only child instead of a `<label>`, for a switch inside another label. |

Also accepts all `<label>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `SwitchInput`: native checked state and form participation.
- `SwitchIndicator`: visible switch surface.

### `SwitchInput`

<!-- AUTO-GENERATED:PART_API:SwitchInput:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLInputElement>` | — | No | Ref forwarded to the underlying native `<input>` element |

Also accepts all `<input>` attributes.
<!-- AUTO-GENERATED:PART_API:SwitchInput:end -->

### `SwitchIndicator`

<!-- AUTO-GENERATED:PART_API:SwitchIndicator:start -->
Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:SwitchIndicator:end -->

## Types

- `SwitchProps`
- `SwitchInputProps`
- `SwitchIndicatorProps`
- `SwitchVariant`
- `SwitchSize`

## State Model

- The visible root mostly provides size and variant context.
- Checked and disabled semantics typically live on `SwitchInput`.
- `useSwitchContext` returns `{ size, variant }` of the root for advanced wrappers and custom compositions.
