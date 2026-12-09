# Skeleton API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `loading` | `boolean` | `true` | No | While true, the content is covered by a placeholder, hidden from assistive technologies and made inert. Defaults to `true`. |
| `asChild` | `boolean` | — | No | If true, the placeholder is drawn on the child element instead of a `<span>`. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref to the `<span>` or the child element. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- None. `Skeleton` is a single exported primitive.

## Types

- `SkeletonProps`

## State Model

- `loading` is controlled by you and is `true` by default.
- While it is true the element has `data-loading`, `inert` and `aria-hidden`. When it is false none of them is set.
