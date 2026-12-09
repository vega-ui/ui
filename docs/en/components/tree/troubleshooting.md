# Tree Troubleshooting

## A Click On The Row Does Not Open The Item

### Symptom

A click on the label of a folder selects it but does not open it; only the chevron opens it.

### Likely Cause

The tree has selection: `multiple`, `value`, `defaultValue` or `onChangeValue` is set. In a tree with selection a click on the row selects the item, and only `TreeItemTrigger` opens and closes it. In a tree without selection, a row opens only when its item has a `TreeGroup`.

### How To Verify

- Check `Tree` for `multiple`, `value`, `defaultValue` and `onChangeValue`.
- Check that the item holds a `TreeGroup` and has `aria-expanded` in the DOM.
- Check whether the row's `onClick` calls `event.preventDefault()`.

### Fix

- Keep the selection and let users open items with the trigger, Right and `*`; this is the usual model of file pickers.
- Remove `multiple` and the value props when the tree is only browsed: then the whole row opens and closes the item.

## An Item Handler Runs For Its Children Too

### Symptom

An `onClick` on a folder runs when a file inside it is clicked, or `preventDefault()` in it stops the files inside from opening and being selected.

### Likely Cause

The handler is on `TreeItem`. The `<li>` of an item contains its `TreeGroup`, so the events of every item inside it bubble through it, like with any nested list.

### How To Verify

- Log `event.target` in the handler and click a child item: the target is inside the child's row.

### Fix

- Move the handler to the `onClick` of `TreeItemLabel`. Rows of different levels are not nested in each other, so a row's handler sees only its own clicks, and Enter clicks the row too.

## The Chevron Stops Opening The Item

### Symptom

After adding an action to a row, neither a click on the row nor a click on the chevron opens the item.

### Likely Cause

The row's `onClick` calls `event.preventDefault()`. `TreeItemTrigger` is inside the row, so a click on it is a click on the row, and `preventDefault()` keeps the item as it is.

### How To Verify

- Remove `preventDefault()` and click the chevron again.

### Fix

- Call `preventDefault()` only when the row should replace the default action completely; keyboard users still open the item with Right and Left.
- To keep the chevron working, skip `preventDefault()` when `event.target` is inside the trigger.

## Typeahead Does Not Find An Item

### Symptom

Typing the first letters of an item does not move the focus to it.

### Likely Cause

Typeahead searches only the visible items, by the `label` of the `TreeItem` or, without it, by the text of its `TreeItemLabel` that a screen reader reads. An item inside a closed item is not visible, and text outside the row or inside `aria-hidden` elements is not searched.

### How To Verify

- Check that every ancestor of the item is open.
- Check that the text you type is the start of the row text, not of a glyph or a count.
- Check whether `label` on the item says something other than the row.

### Fix

- Open the ancestors first with Right or `*`, or control `expanded` to open them.
- Pass `label` with the text users type when the row holds more than the name, such as a count or extra words. Hide decorative text glyphs with `aria-hidden`.

## Row Colors Set On The Tree Do Not Change The Rows

### Symptom

`--tree-item-background-color` or `--tree-item-color` set on `Tree` with a class or an inline style has no effect, while `--tree-indent` and `--tree-item-height` set the same way work.

### Likely Cause

The row color variables change with the state of each row, so they are declared on `TreeItemLabel` itself, and the row's own value wins over the one inherited from the tree. The size variables are declared on `Tree` and are inherited.

### How To Verify

- Inspect a row: the color variable is declared on the row element.

### Fix

- Set the color variables on the rows, with a `className` on `TreeItemLabel` or with a selector such as `.myTree [role='treeitem'] > div[data-selected]`, as in the [styling examples](./styling.md#examples).

## A Long Name Runs Past The Tree

### Symptom

A long item name, at the top or inside a group, goes past the edge of the tree or makes its container scroll sideways.

### Likely Cause

Rows do not wrap and the tree does not truncate them: cutting the text with an ellipsis needs an element around the text, and the row renders only what you pass.

### How To Verify

- Check whether the text of the row is a bare string or sits in an element of your own.

### Fix

- Wrap the text in an element with `min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, as in the [styling examples](./styling.md#examples), and put the full name in its `title`.
