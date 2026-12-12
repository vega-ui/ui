# Fieldset API

## Root Props


<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `appearance` | `FieldsetAppearance` | `'transparent'` | No | Visual appearance of the fieldset container. |

Also accepts all `<fieldset>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `FieldsetLegend`: semantic legend for the group.
- `FieldsetHeader`: optional descriptive block below the legend.

### `FieldsetLegend`

<!-- AUTO-GENERATED:PART_API:FieldsetLegend:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `textStyle` | `TextStyle` | — | No | Text style from the theme: font size, line height, weight and letter spacing. Without it, the text inherits them from its parent. |
| `asChild` | `boolean` | — | No | If true, renders the text as a child component using `Slot`. Useful for compatibility with native elements or other components. |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref to the underlying `<span>` or slotted element. Useful for measuring, focusing, or DOM manipulation. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:FieldsetLegend:end -->

### `FieldsetHeader`

<!-- AUTO-GENERATED:PART_API:FieldsetHeader:start -->
Also accepts all HTML attributes.
<!-- AUTO-GENERATED:PART_API:FieldsetHeader:end -->

## Types

- `FieldsetAppearance = 'transparent' | 'outlined' | string`
- `FieldsetProps`
- `FieldsetLegendProps`
- `FieldsetHeaderProps`

## State Model

- `Fieldset` itself does not manage controlled state.
- Native `disabled` on the root disables descendant form controls by browser semantics.
- Validation, selection, and value state belong to the controls rendered inside the group.
