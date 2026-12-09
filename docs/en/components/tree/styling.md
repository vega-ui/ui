# Tree Styling

## Overview

`Tree` sets the size of the whole tree: it has `data-size` and declares the row height, the indent per level, the trigger size and the font size, and every row inherits them. `TreeItemLabel`, the row, draws the rest: the indent by level, the hover and selected backgrounds and the focus outline. The focus is on the `<li>`, and the outline is drawn on its row, so an open item does not outline its children. Rows change their highlight instantly. `TreeGroup` animates its height and fades its opacity when it opens and closes, and a closing group stays visible until the animation ends. `TreeItemTrigger` only sizes the glyph you pass and turns it by 90° while the item is open.

## Public CSS Variables

| Variable | Used By | Purpose |
| --- | --- | --- |
| `--tree-item-height` | `Tree` | Minimum height of a row; `size` sets it. Also sets the corner radius of the row. |
| `--tree-indent` | `Tree` | Indent added per level. |
| `--tree-trigger-size` | `Tree` | Size of the trigger box, `1em` by default. Rows of items without children start after this space, so labels line up. |
| `--tree-level` | `TreeItem` | Level of the item, 1 for the top items; set inline by the tree and read by the row for its indent. |
| `--tree-item-color` | `TreeItemLabel` | Text color of a row; the disabled color while disabled. |
| `--tree-item-background-color` | `TreeItemLabel` | Background of a row; transparent, `--fills-secondary` while selected. |
| `--tree-item-background-color-hover` | `TreeItemLabel` | Background of a row under the pointer; `--fills-tertiary`, `--fills-secondary-hover` while selected. |
| `--focus-color` | `TreeItemLabel` | Focus outline color. |
| `--transition-state-delay` | `TreeGroup`, `TreeItemTrigger` | Duration of the group height and opacity animation and of the trigger turn. |

The size variables are declared on `Tree`, so set them on the tree with a `className` or `style`. The row color variables change with the state of each row, so they are declared on `TreeItemLabel`: set them on the rows, with a `className` on `TreeItemLabel` or with a selector such as `.myTree [role='treeitem'] > div`.

## Part-Level Variables

- `Tree`: no list markers, padding or margin, the default font family, and the row height, indent, trigger size and font size by `data-size`.
- `TreeGroup`: no list markers, padding or margin, and overflow clipped only vertically, for the height animation. It does not indent: the indent is padding on each row, so a row's background spans the whole width of the tree.
- `TreeItem`: no list marker and no outline; the focus outline is drawn by its row.
- `TreeItemLabel`: a flex row with a small gap, inline padding from the level, the primary label color, no wrapping, no truncation and no text selection. The rows of items without a `TreeGroup` (`li:not(:has(> ul))`) add the trigger size and the gap to their indent.
- `TreeItemTrigger`: an inline box of `--tree-trigger-size`, in the secondary label color, with a pointer cursor.

## State And Variant Interaction

- `size` sets `data-size` on `Tree`: `xs`, `sm`, `md` (the default), `lg` or `xl` change the row height and the font size of every row. A size of your own, such as `size='dense'`, keeps the `md` values until you set `--tree-item-height`, `--tree-indent` and `font-size` for `[data-size='dense']`.
- `[data-selected]` on the row: a neutral `--fills-secondary` background, with `--fills-secondary-hover` under the pointer. The text color stays the same.
- `[data-expanded]` on the row marks an open item with children; on the group it is the open state that the height and opacity animation follows.
- `[data-expanded]` on the trigger turns it by 90°, by −90° in right-to-left. In right-to-left the trigger also mirrors the `<svg>` inside it, so a chevron that points to the inline end needs no mirroring of its own.
- `[data-disabled]` on the row: the disabled label color, no hover background and a `not-allowed` cursor.
- `:focus-visible` on the item draws a 2px outline inside its row, `Highlight` in forced colors.
- In forced colors the selected row uses `SelectedItem` for the background and `SelectedItemText` for the text.
- `prefers-reduced-motion: reduce` opens and closes groups without the animation and turns the trigger without the transition.

## Examples

<!-- example: tree/styling-examples.css -->
```css
.compactTree {
  --tree-item-height: var(--spacing-14);
  --tree-indent: var(--spacing-8);
}

.accentSelectionTree [role='treeitem'] > div[data-selected] {
  --tree-item-color: var(--color-white);
  --tree-item-background-color: var(--color-primary-500);
  --tree-item-background-color-hover: var(--color-primary-600);
  --label-secondary: var(--color-white);
}

.treeRowName {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```
<!-- /example -->

A row does not truncate a long name: it does not wrap, and the name runs past the edge of the tree at any level, since a group clips only vertically. To cut it with an ellipsis, wrap the text in an element of your own with the `.treeRowName` styles above, for example `<span className='treeRowName' title={name}>{name}</span>`, with the full name in `title`. The row is a flex container, so `min-width: 0` lets the element shrink. The tree does not do it itself, since that would need an element inside the row you did not render.

## Do Not Override

- Do not put padding or margin on `TreeGroup` to indent the children: the row backgrounds would no longer span the tree, and the focus outline would shift. Change `--tree-indent` instead.
- Do not set `display`, `height` or `overflow` on `TreeGroup`: a closed group is hidden with `hidden="until-found"`, which find in page needs, and its height is animated when it opens and closes.
- Do not remove the focus outline of the rows.
- Do not set a transform on `TreeItemTrigger` itself or on the `<svg>` inside it in right-to-left: they carry the turn and the mirroring. Put other glyphs, such as a character, in a wrapper element and transform that.
