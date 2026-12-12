# Text API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `textStyle` | `TextStyle` | — | No | Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref to the underlying `<span>` or slotted element. Useful for measuring, focusing, or DOM manipulation. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. `Text` is a single exported primitive.

## Types

- `TextProps`
- `TextStyle`: the names in `TextStyles`
- `TextStyles`

## State Model

- `Text` has no controlled state.
- All dynamic behavior comes from parent content or styling decisions.
