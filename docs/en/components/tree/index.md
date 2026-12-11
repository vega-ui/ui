# Tree

## Doc Profile

`advanced interactive`

## Summary

`Tree` is a [compound component](../../glossary.md#compound-component) that shows items nested in groups that open and close, like folders and files. Each `TreeItem` holds its visible row in `TreeItemLabel`, and an item with children holds them in a `TreeGroup`. It follows the WAI-ARIA tree view pattern: the tree is one Tab stop, Up and Down move between the visible items, Right and Left open and close them, and the items can be selected one at a time or several at once. In a tree without selection a click on the row of an item with children opens and closes it; in a tree with selection the click selects, and the `TreeItemTrigger` glyph opens and closes.

## Imports

```tsx
import {
  Tree,
  TreeItem,
  TreeItemLabel,
  TreeItemTrigger,
  TreeGroup,
  type TreeProps,
  type TreeItemProps,
  type TreeItemLabelProps,
  type TreeItemTriggerProps,
  type TreeGroupProps,
} from '@vega-ui/react';
```

## Exported Types

- `TreeProps`
- `TreeItemProps`
- `TreeItemLabelProps`
- `TreeItemTriggerProps`
- `TreeGroupProps`
- `TreeSize`
- `TreeValue`

## Minimal Composition

<!-- example: tree/minimal-composition.tsx -->
```tsx
import { Icon, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
  </TreeItemTrigger>
);

export default function MinimalComposition() {
  return (
    <Tree aria-label='Files' defaultExpanded={['src']} style={{ width: '100%', maxWidth: 320 }}>
      <TreeItem value='src'>
        <TreeItemLabel>{chevron}src</TreeItemLabel>
        <TreeGroup>
          <TreeItem value='components'>
            <TreeItemLabel>{chevron}components</TreeItemLabel>
            <TreeGroup>
              <TreeItem value='button'><TreeItemLabel>Button.tsx</TreeItemLabel></TreeItem>
              <TreeItem value='dialog'><TreeItemLabel>Dialog.tsx</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value='hooks'>
            <TreeItemLabel>{chevron}hooks</TreeItemLabel>
            <TreeGroup>
              <TreeItem value='use-toggle'><TreeItemLabel>useToggle.ts</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value='index'><TreeItemLabel>index.ts</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value='docs'>
        <TreeItemLabel>{chevron}docs</TreeItemLabel>
        <TreeGroup>
          <TreeItem value='getting-started'><TreeItemLabel>getting-started.md</TreeItemLabel></TreeItem>
          <TreeItem value='changelog'><TreeItemLabel>changelog.md</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value='package'><TreeItemLabel>package.json</TreeItemLabel></TreeItem>
      <TreeItem value='readme'><TreeItemLabel>README.md</TreeItemLabel></TreeItem>
    </Tree>
  );
}
```
<!-- /example -->

## Your Own Component

The minimal composition above shows the parts in place. In an app, compose them once in a file of your own and import that component everywhere. `MyTree` passes its props to `Tree` and renders a `MyTreeItem` for each node of `nodes`; `MyTreeItem` adds the trigger glyph and a `TreeGroup` only to a node with `children`, and renders the children the same way, so data of any depth becomes a tree. See [Component recipes](../../recipes.md).

<!-- example: tree/recipe.tsx -->
```tsx
import { Icon, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger, type TreeProps } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import type { ReactNode } from 'react';
import './examples.css';

interface MyTreeNode {
  value: string
  label: ReactNode
  children?: MyTreeNode[]
}

interface MyTreeItemProps {
  node: MyTreeNode
}

export function MyTreeItem({ node }: MyTreeItemProps) {
  if (node.children === undefined) {
    return (
      <TreeItem value={node.value}>
        <TreeItemLabel>{node.label}</TreeItemLabel>
      </TreeItem>
    );
  }

  return (
    <TreeItem value={node.value}>
      <TreeItemLabel>
        <TreeItemTrigger>
          <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
        </TreeItemTrigger>
        {node.label}
      </TreeItemLabel>
      <TreeGroup>
        {node.children.map((child) => <MyTreeItem key={child.value} node={child} />)}
      </TreeGroup>
    </TreeItem>
  );
}

interface MyTreeProps<Multiple extends boolean = false> extends TreeProps<Multiple> {
  nodes: MyTreeNode[]
}

export function MyTree<Multiple extends boolean = false>({ nodes, ...props }: MyTreeProps<Multiple>) {
  return (
    <Tree {...props}>
      {nodes.map((node) => <MyTreeItem key={node.value} node={node} />)}
    </Tree>
  );
}

const handbook: MyTreeNode[] = [
  {
    value: 'onboarding',
    label: 'Onboarding',
    children: [
      { value: 'first-week', label: 'First week' },
      { value: 'accounts', label: 'Accounts and access' },
    ],
  },
  {
    value: 'engineering',
    label: 'Engineering',
    children: [
      {
        value: 'workflow',
        label: 'Workflow',
        children: [
          { value: 'code-review', label: 'Code review' },
          { value: 'releases', label: 'Releases' },
        ],
      },
      { value: 'on-call', label: 'On-call' },
    ],
  },
  { value: 'holidays', label: 'Holidays' },
];

export default function Recipe() {
  return (
    <MyTree aria-label='Handbook' nodes={handbook} defaultExpanded={['engineering']} defaultValue='on-call' style={{ width: '100%', maxWidth: 320 }} />
  );
}
```
<!-- /example -->

## Required Parts

- `Tree`: the `<ul role="tree">` root that owns the expanded items, the selection and the size
- `TreeItem`: an `<li role="treeitem">` with a unique `value`
- `TreeItemLabel`: the visible row of an item and its accessible name

## Optional Parts

- `TreeGroup`: the `<ul role="group">` of the children; an item with a `TreeGroup` opens and closes
- `TreeItemTrigger`: the glyph that opens and closes its item on a click, hidden from assistive technologies

## Composition Order

1. `Tree`
2. `TreeItem`
3. `TreeItemLabel`, with an optional `TreeItemTrigger` inside
4. `TreeGroup`, after the label, with more `TreeItem`s

## Variants

- Without selection versus with selection: `multiple` or any of `value`, `defaultValue` and `onChangeValue` makes the items selectable
- One selected item versus several with `multiple`, where `value` is an array
- Uncontrolled through `defaultExpanded` and `defaultValue` versus [controlled](../../glossary.md#controlled) through `expanded`, `onChangeExpanded`, `value` and `onChangeValue`
- Size variants through `size`: `xs`, `sm`, `md`, `lg`, `xl`

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- A closed `TreeGroup` stays mounted with `hidden="until-found"` and `aria-hidden="true"`: find in page reaches the text of closed items and opens every item above it without the height animation. The reveal is final: a controlled parent that keeps its old `expanded` leaves those items open until it passes a new `expanded`.
- An empty `TreeGroup` still makes its item open and close. Mark children that are loading with `aria-busy` on the group and render your own placeholder in it, as in the [lazy loading example](./examples.md#edge-children-loaded-when-a-year-opens).
- Typeahead looks for the text a screen reader reads in the row: text inside `aria-hidden` elements, such as the trigger glyph, is skipped, and a renamed row is found by its new text. Pass `label` on `TreeItem` when that text is not what users type, for example when the row also holds a count or extra words.
- A `disabled` item keeps the focus but does not open, close or get selected. Its children stay as they are.
- `disabled` on `Tree` disables every item and takes the tree out of the tab order, like a disabled `select`: no item takes the focus, opens, closes or gets selected. The parent can still open and close items through `expanded`.
- Without `value` and `defaultValue`, Tab enters the tree on the first item. A selected item inside a closed item is not visible, so Tab enters on the first visible one.
- Enter clicks the row of the focused item, its `TreeItemLabel`: the row's `onClick` runs, and then the click selects the item in a tree with selection, or opens or closes an item with children in a tree without selection. `event.preventDefault()` in the row's `onClick` keeps the item as it is. On a disabled item Enter does nothing and the row's `onClick` does not run; a pointer click on a disabled row still runs it, so check the state there if the action must not happen.

## Common Mistakes

- Forgetting `aria-label` or `aria-labelledby` on `Tree`.
- Using a tree for site navigation. A sidebar of links is a `<nav>` with lists of links and collapsible sections; see the [sidebar navigation pattern](./patterns.md#sidebar-navigation-without-a-tree).
- Putting links, buttons or fields inside `TreeItemLabel`: the item is the one focusable element of its row, and the tree keys do not reach controls inside it.
- Repeating a `value` in two items: `expanded` and `value` refer to items by it, so it must be unique in the whole tree.
- Expecting a click on the row to open a folder in a tree with selection: there the row selects, and the trigger opens.
- Putting `onClick` on `TreeItem`: the `<li>` contains its children, so the handler runs for clicks on every item inside it, and its `preventDefault()` cancels their opening and selection. Put actions on the `onClick` of `TreeItemLabel`.
