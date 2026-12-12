# Tree Anatomy

## Overview

`Tree` is a root list of items, and each item can hold a list of its own. The root owns the state and the keyboard; each `TreeItem` registers its `value` and its parent, and a `TreeGroup` registers itself with its item, which makes that item a branch, so the tree knows the levels, the positions and which items are visible. The visible row and the children are separate parts: the row is `TreeItemLabel`, the children are `TreeGroup`.

## Required Parts

### `Tree`

Renders `<ul role="tree">`, with `aria-multiselectable` when `multiple` is set and `data-size`. Owns the expanded items (`expanded`, `defaultExpanded`, `onChangeExpanded`), the selection (`value`, `defaultValue`, `onChangeValue`, `multiple`) and the `size`. It needs an accessible name from `aria-label` or `aria-labelledby`.

### `TreeItem`

Renders `<li role="treeitem">`, the element that gets the focus. It has a `value` unique in the tree, `aria-level`, `aria-posinset` and `aria-setsize`, `aria-selected` in a tree with selection, and `aria-expanded` only when it holds a `TreeGroup`. It is named by its `TreeItemLabel` through `aria-labelledby`, so its children are not read as part of its name. Its optional `label` is the plain text typeahead looks for instead of the row text. Sets `--tree-level` for the indent.

### `TreeItemLabel`

Renders a `<div>`: the visible row of the item, indented by the level, and its accessible name. Put the text, icons and the `TreeItemTrigger` in it, but no buttons or links: everything inside it names the item, and its text is what typeahead looks for. Actions go on its `onClick`, which Enter runs too. It has `data-selected`, `data-disabled`, and `data-expanded` while an item with children is open.

## Optional Parts

### `TreeGroup`

Renders `<ul role="group">` with the child `TreeItem`s. An item with a `TreeGroup` is an item with children: it gets `aria-expanded` and opens and closes. A closed group has `hidden="until-found"` and `aria-hidden="true"` and stays mounted. A group can be empty while its children load; mark it with `aria-busy`.

### `TreeItemTrigger`

Renders a `<span aria-hidden="true">` that opens and closes its item on a click. It is not in the Tab order, because the keyboard opens items with Right and Left. It draws nothing itself: pass the glyph, usually a chevron that points to the inline end. It has `data-expanded` and turns by 90° while the item is open.

## Composition Order

1. `Tree`
2. `TreeItem`, one per item
3. `TreeItemLabel`, first in the item, with an optional `TreeItemTrigger` before the text
4. `TreeGroup`, after the label, holding the child `TreeItem`s

## Valid Composition Patterns

The tree is named by a visible heading through `aria-labelledby`. A count follows the text in each folder row, so `label` on the item gives typeahead the plain name.

<!-- example: tree/valid-composition-patterns.tsx -->
```tsx
import { useId } from 'react';
import { Heading, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const countStyle = { marginInlineStart: 'auto', color: 'var(--label-tertiary)', fontVariantNumeric: 'tabular-nums' };

export default function ValidCompositionPatterns() {
  const titleId = useId();

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      <Heading id={titleId} as='h3' textStyle='title'>Tasks</Heading>
      <Tree aria-labelledby={titleId} size='sm' defaultExpanded={['spring']} defaultValue='design-review'>
        <TreeItem value='spring' label='Spring release'>
          <TreeItemLabel>
            <TreeItemTrigger>
              <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
            </TreeItemTrigger>
            Spring release
            <Text textStyle='body-sm' style={countStyle}>3</Text>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='design-review'><TreeItemLabel>Design review</TreeItemLabel></TreeItem>
            <TreeItem value='pricing-page'><TreeItemLabel>Pricing page</TreeItemLabel></TreeItem>
            <TreeItem value='release-notes'><TreeItemLabel>Release notes</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='backlog' label='Backlog'>
          <TreeItemLabel>
            <TreeItemTrigger>
              <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
            </TreeItemTrigger>
            Backlog
            <Text textStyle='body-sm' style={countStyle}>1</Text>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='dark-mode'><TreeItemLabel>Dark mode for charts</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    </section>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### `TreeItem` outside `Tree`

An item outside a tree has no tree to register with: it gets no level, no position and no keyboard.

### Text directly in `TreeItem`

The item is named by its `TreeItemLabel`. Text placed next to the label instead of inside it is not part of the name, and it is not indented.

### `TreeGroup` inside `TreeItemLabel`

The group must be a sibling of the label inside the item. Inside the row it would be part of the item's name and of the row's layout.

### Interactive elements in a row

Links, buttons and fields inside `TreeItemLabel` are not reached by the tree keys, and screen readers read the row as one item. Put actions next to the tree, for example in a [Toolbar](../toolbar/) that works on the selected item, or run them from the `onClick` of `TreeItemLabel`.

### Links as items

A tree of links is site navigation. Screen readers announce a tree, not links, and the tree keys replace the Tab order users expect there. Use the [sidebar navigation pattern](./patterns.md#sidebar-navigation-without-a-tree) instead.
