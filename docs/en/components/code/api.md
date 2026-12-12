# Code API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | No | Ref forwarded to the native `<code>` HTML element. Enables direct access for focus, measurement, or custom logic. |
| `textStyle` | `TextStyle` | — | No | Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. `Code` is a single exported primitive.

## Types

- `CodeProps`

## State Model

- `Code` has no controlled state.
- Visual presentation is static unless parent content or styles change.
