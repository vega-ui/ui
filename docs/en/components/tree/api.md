# Tree API

## Root Props

<!-- AUTO-GENERATED:ROOT_API:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `expanded` | `string[]` | — | No | Values of the expanded items (controlled). |
| `defaultExpanded` | `string[]` | — | No | Values of the items expanded on mount (uncontrolled). |
| `onChangeExpanded` | `(expanded: string[]) => void` | — | No | Callback fired with the values of the expanded items when an item opens or closes. |
| `multiple` | `Multiple` | — | No | Allows selecting several items. Determines the structure of `value`: an array when true. |
| `value` | `TreeValue<Multiple>` | — | No | The currently selected value (controlled). Without `multiple`, `value`, `defaultValue` and `onChangeValue` the items are not selectable. Without `multiple`, `null` clears the selection. |
| `defaultValue` | `NoInfer<TreeValue<Multiple>>` | — | No | The default selected value (uncontrolled). |
| `onChangeValue` | `(value: TreeValue<Multiple>) => void` | — | No | Callback fired when the selection changes. |
| `size` | `TreeSize` | `'md'` | No | Visual size of the items. |
| `disabled` | `boolean` | `false` | No | Prevents interaction and removes the tree from the tab order. |
| `typeahead` | `boolean` | `true` | No | Enables moving to an item by typing the start of its label. |
| `ref` | `Ref<HTMLUListElement>` | — | No | Ref forwarded to the `<ul role="tree">` element. |

Also accepts all `<ul>` attributes.
<!-- AUTO-GENERATED:ROOT_API:end -->

## Child Parts

- `TreeItem`: one item with a `value`.
- `TreeItemLabel`: the visible row of an item.
- `TreeItemTrigger`: the glyph that opens and closes an item on a click.
- `TreeGroup`: the children of an item.

### `TreeItem`

<!-- AUTO-GENERATED:PART_API:TreeItem:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | — | Yes | Value of the item, used by `expanded` and `value` of Tree. Unique in the tree. |
| `disabled` | `boolean` | `false` | No | Keeps the item focusable but stops it from opening, closing and being selected. |
| `label` | `string` | — | No | Plain text of this item, used instead of the text of its TreeItemLabel for typeahead. |
| `ref` | `Ref<HTMLLIElement>` | — | No | Ref forwarded to the `<li role="treeitem">` element. |

Also accepts all `<li>` attributes.
<!-- AUTO-GENERATED:PART_API:TreeItem:end -->

### `TreeItemLabel`

<!-- AUTO-GENERATED:PART_API:TreeItemLabel:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | — | No | Ref forwarded to the `<div>` element. |

Also accepts all `<div>` attributes.
<!-- AUTO-GENERATED:PART_API:TreeItemLabel:end -->

### `TreeItemTrigger`

<!-- AUTO-GENERATED:PART_API:TreeItemTrigger:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLSpanElement>` | — | No | Ref forwarded to the `<span>` element. |

Also accepts all `<span>` attributes.
<!-- AUTO-GENERATED:PART_API:TreeItemTrigger:end -->

### `TreeGroup`

<!-- AUTO-GENERATED:PART_API:TreeGroup:start -->
| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ref` | `Ref<HTMLUListElement>` | — | No | Ref forwarded to the `<ul role="group">` element. |

Also accepts all `<ul>` attributes.
<!-- AUTO-GENERATED:PART_API:TreeGroup:end -->

## Types

- `TreeProps`
- `TreeItemProps`
- `TreeItemLabelProps`
- `TreeItemTriggerProps`
- `TreeGroupProps`
- `TreeSize`: `'xs' | 'sm' | 'md' | 'lg' | 'xl'`, or a string of your own with styles for `[data-size='…']` on `Tree`
- `TreeValue<Multiple>`: `string[]` when `Multiple` is `true`, otherwise `string | null`

## State Model

- The expanded items are an array of item values. In controlled mode a change the parent does not accept is never shown or animated, except a reveal by find in page, described below; changes made by the parent, such as "Expand all", animate like the user's own. `Tree` can be uncontrolled through `defaultExpanded` or [controlled](../../glossary.md#controlled) through `expanded` and `onChangeExpanded`. `onChangeExpanded` receives the whole next array, so "Expand all" and "Collapse all" are a `setExpanded` call.
- A value in `expanded` opens an item only when the item has a `TreeGroup`; values of items without children and of unknown items are ignored. When a parent closes, its open children stay in `expanded` and are open again the next time it opens.
- Without `multiple`, `value`, `defaultValue` and `onChangeValue` the items are not selectable and get no `aria-selected`. Any of them makes the items selectable. `value` is a string or `null`, or an array with `multiple`; `null` clears a single selection.
- `onChangeValue` is called when the user selects with a click, Space, Enter or, with `multiple`, the Shift and Control keys. A controlled parent that keeps `value` keeps the selection.
- With selection, a click on the row selects the item and only `TreeItemTrigger` opens and closes it. Without selection, a click anywhere on the row of an item with children opens and closes it. Enter clicks the row of the focused item, so it does the same. In both, the `onClick` of `TreeItemLabel` runs first, and `event.preventDefault()` in it keeps the item as it is. The trigger is inside the row, so that also keeps the trigger from opening and closing the item: this is how a row gets a default action of your own.
- Handlers on `TreeItem` receive the events of all its descendants, like any nested `<li>`, and `preventDefault()` there cancels the opening and selection of the items inside it. Put item handlers on `TreeItemLabel`; rows of different levels are not nested in each other.
- When find in page or a text fragment link reveals text in a closed group, that item and every item above it open without the height animation, since the browser has already shown the text, and `onChangeExpanded` reports the new array. The reveal is final, like the browser closing a popover: a controlled parent that keeps its old `expanded` does not close the items, and they stay open with `aria-expanded="true"`. The parent closes them only by passing a new `expanded`, and then they close with the usual animation. A click on the trigger or Left on such an item closes it as usual.
- When an item closes while the focus is inside it, the focus moves to the nearest visible item above it, also when a controlled parent closes it.
- `TreeItem`, `TreeItemLabel`, `TreeItemTrigger` and `TreeGroup` take their `id`, `role`, `tabIndex`, `aria-*` state and `hidden` from the tree, and a closed `TreeGroup` also gets `aria-hidden`; `id` is not a prop of `TreeItem` or `TreeItemLabel`.
- Typeahead looks for the `label` of each `TreeItem` or, without it, for the text of its `TreeItemLabel` outside `aria-hidden` elements. The text is read again whenever it changes, also when a component of your own inside the row changes it, like an inline rename.
- On the item, `aria-expanded`, `aria-selected` and `aria-disabled` carry its state. `data-expanded` marks the label, the trigger and the group of an open item with children, `data-selected` and `data-disabled` mark the label, and `data-size` marks `Tree`, which has `aria-disabled` when it is disabled.

## Integration Notes

- A tree is not a form field and submits nothing. To send the selection with a form, mirror `value` into hidden inputs yourself.
- Selection is not tied to opening: selecting an item does not open it, and closing an item keeps its selected children selected. With `multiple`, Control+A selects every enabled item, including the items inside closed items.
- The tree does not virtualize: every item is rendered and registered, so keep very large trees lazy, loading the children of an item when it opens.
