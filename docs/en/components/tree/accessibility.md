# Tree Accessibility

## Labeling

- Give `Tree` a name with `aria-label`, or point `aria-labelledby` at a visible heading. The components never set a label themselves.
- Each item is named by the text of its `TreeItemLabel` through `aria-labelledby`, not by the text of its children. Keep the text of a row short and specific: it is what screen readers announce and what typeahead looks for. Typeahead skips text inside `aria-hidden` elements and follows renames; when the row holds more than the name, for example a count after it, pass `label` on `TreeItem` for typeahead.
- Icons in a row have no text and add nothing to the name. When an icon carries meaning, such as a lock on an unavailable item, say it in text too, for example with `aria-describedby` pointing at a `HelperText`.

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>↓</kbd> / <kbd>↑</kbd> | Moves the focus to the next or previous visible item, without wrapping around the ends. Items inside a closed item are skipped. Disabled items take the focus too. |
| <kbd>→</kbd> | On a closed item with children: opens it and keeps the focus on it. On an open item, disabled or not: moves the focus to its first child. Does nothing on an item without children or on a closed disabled one. Mirrored in right-to-left, where ← does it. |
| <kbd>←</kbd> | On an open item: closes it. On a closed item, an item without children or an open disabled item: moves the focus to its parent. Mirrored in right-to-left, where → does it. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves the focus to the first or last visible item. |
| <kbd>*</kbd> | Opens every item with children on the level of the focused item, except disabled ones. The focus stays where it is. |
| <kbd>r</kbd> | Typeahead: a printable character moves the focus to the next visible item whose text starts with the typed text; characters typed quickly add up. Items inside closed items are not searched. Turned off with `typeahead={false}`. |
| <kbd>Space</kbd> | In a tree with selection: selects the focused item. With `multiple`, selects or deselects it and keeps the others. Does nothing on a disabled item or in a tree without selection. |
| <kbd>Enter</kbd> | Clicks the row of the focused item, its `TreeItemLabel`, so the `onClick` of the row runs. In a tree without selection the click also opens or closes an item with children, and in a tree with selection it selects the item, like a click with the pointer; `preventDefault()` in the row's `onClick` keeps the item as it is. Does nothing on a disabled item. |
| <kbd>Shift</kbd> + <kbd>↓</kbd> / <kbd>Shift</kbd> + <kbd>↑</kbd> | With `multiple`: moves the focus to the next or previous visible item and selects or deselects it. |
| <kbd>Shift</kbd> + <kbd>Space</kbd> | With `multiple`: selects every visible item from the anchor, the last item selected with Space or a click if it is still selected, or else the focused one, to the focused one. |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Home</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>End</kbd> | With `multiple`: selects every visible item from the anchor, the last item selected with Space or a click if it is still selected, or else the focused one, to the first or last item, and moves the focus there. |
| <kbd>Ctrl</kbd> + <kbd>a</kbd> | With `multiple`: selects every enabled item, including the items inside closed items. `Meta+A` on macOS. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | The tree is one tab stop: Tab moves the focus to the selected item, with `multiple` to the first item of `value` that is visible, or to the first item when none is visible, and Shift+Tab moves it out of the tree. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

## Focus Behavior

- The tree is one Tab stop with a roving `tabIndex`: the selected item when it is visible, with `multiple` the first item of `value` that is visible, otherwise the first item. While the focus is in the tree, the focused item is the Tab stop.
- Disabled items take the focus, so keyboard and screen reader users can find them and read why they are unavailable.
- When an item closes while the focus is on one of its children, the focus moves to the nearest visible item above it, also when a controlled parent closes it.
- The focus outline is drawn on the row of the focused item, inside its box, so the outline of an open item does not surround its children.
- A pointer click focuses the clicked item. With selection the click also selects it; without selection a click on the row of an item with children opens or closes it. `TreeItemTrigger` opens and closes in both, and does not take the focus itself.

## Screen Reader Semantics

- `Tree` is a `tree`, with `aria-multiselectable` when `multiple` is set. Each `TreeItem` is a `treeitem` with `aria-level`, `aria-posinset` and `aria-setsize`, and each `TreeGroup` is a `group`. `aria-level` comes from the nesting, already in the server HTML. Until an item registers with the tree, `aria-posinset` and `aria-setsize` are left out, and the browser computes them from the nesting of the lists.
- Only items with a `TreeGroup` get `aria-expanded`, so screen readers announce "collapsed" or "expanded" only where there is something to open. An item learns that it has a `TreeGroup` when the group registers, so in the server HTML only the open items have `aria-expanded`.
- Items get `aria-selected` only in a tree with selection; in a tree without selection nothing is announced as selected or not selected.
- Disabled items have `aria-disabled="true"` and are announced as unavailable. A disabled `Tree` has `aria-disabled="true"` too, and so does each of its items.
- In forced colors, the selected row uses the system `SelectedItem` and `SelectedItemText` colors, and the focus outline uses `Highlight`.
- `TreeItemTrigger` is `aria-hidden`: the open state is already announced by `aria-expanded` on the item.
- A closed group is hidden with `hidden="until-found"` and `aria-hidden="true"`, so its items are not in the accessibility tree until it opens. An empty group with `aria-busy` tells assistive technologies that its children are loading.

## Accessibility Risks

- A tree without a name.
- A tree used for navigation between pages: screen readers announce a tree and its items, not links, and the arrow keys replace the Tab order users expect. Use the [sidebar navigation pattern](./patterns.md#sidebar-navigation-without-a-tree).
- Links, buttons or fields inside a row: they are not reached by the tree keys.
- A tree with selection whose rows also run an action on click: users cannot tell whether a click picks the item or does something. Run the action from a separate control that works on the selected item, or leave the tree without selection.
- Shift-click and Control-click range selection with the pointer is not supported; with `multiple`, a click selects or deselects one item, and the Shift and Control keys extend the selection only from the keyboard.
- Tri-state checkboxes for a parent whose children are partly selected are not supported.
