# Heading API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `as` | `HeadingAs` | `'h1'` | No | The HTML heading tag to render (e.g., 'h1', 'h2'). Defines semantic structure and accessibility level. |
| `textStyle` | `TextStyle` | — | No | Text style from the theme, independent of the `as` tag. Defaults by level: `heading` for h1, `heading-sm` for h2, `title-lg` for h3, `title` for h4, `title-sm` for h5 and h6. |
| `ref` | `Ref<HTMLHeadingElement>` | — | No | Ref to the native HTML heading element. Useful for DOM access or focus management. |

Also accepts all `<h1>–<h6>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. `Heading` is a single exported primitive.

## Types

- `HeadingProps`
- `HeadingAs`
- `TextStyle`

## State Model

- `Heading` has no controlled state.
- Semantics come from `as`; visuals come from the text style of the level or `textStyle`.
