# Tree Examples

## Basic

### Basic: folders and files with icons

A folder icon and a file icon sit in each row after the trigger. `expanded` is controlled only to pick the open folder icon for the open items; the rows of files leave room for the trigger, so the icons line up. The icons have no text, so the name of each item is still its file name.

<!-- example: tree/folder-icons.tsx -->
```tsx
import { useState } from 'react';
import { Icon, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon, FileImageIcon, FileTextIcon, FolderIcon, FolderOpenIcon } from '@vega-ui/icons';
import './examples.css';

interface Entry {
  value: string
  name: string
  kind: 'folder' | 'document' | 'image'
  children?: Entry[]
}

const entries: Entry[] = [
  {
    value: 'brand',
    name: 'Brand',
    kind: 'folder',
    children: [
      { value: 'logo', name: 'logo.svg', kind: 'image' },
      { value: 'palette', name: 'palette.png', kind: 'image' },
      { value: 'voice', name: 'Voice and tone.md', kind: 'document' },
    ],
  },
  {
    value: 'campaigns',
    name: 'Campaigns',
    kind: 'folder',
    children: [
      {
        value: 'spring',
        name: 'Spring launch',
        kind: 'folder',
        children: [
          { value: 'brief', name: 'Brief.md', kind: 'document' },
          { value: 'banner', name: 'banner.png', kind: 'image' },
        ],
      },
    ],
  },
  { value: 'notes', name: 'Meeting notes.md', kind: 'document' },
];

const iconStyle = { color: 'var(--label-secondary)', flexShrink: 0 };

function FileEntry({ entry, expanded }: { entry: Entry, expanded: string[] }) {
  if (entry.children === undefined) {
    return (
      <TreeItem value={entry.value}>
        <TreeItemLabel>
          <Icon size='sm' style={iconStyle}>{entry.kind === 'image' ? <FileImageIcon /> : <FileTextIcon />}</Icon>
          {entry.name}
        </TreeItemLabel>
      </TreeItem>
    );
  }

  const open = expanded.includes(entry.value);

  return (
    <TreeItem value={entry.value}>
      <TreeItemLabel>
        <TreeItemTrigger>
          <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
        </TreeItemTrigger>
        <Icon size='sm' style={iconStyle}>{open ? <FolderOpenIcon /> : <FolderIcon />}</Icon>
        {entry.name}
      </TreeItemLabel>
      <TreeGroup>
        {entry.children.map((child) => <FileEntry key={child.value} entry={child} expanded={expanded} />)}
      </TreeGroup>
    </TreeItem>
  );
}

export default function FolderIcons() {
  const [expanded, setExpanded] = useState(['brand']);

  return (
    <Tree aria-label='Shared files' expanded={expanded} onChangeExpanded={setExpanded} style={{ width: '100%', maxWidth: 320 }}>
      {entries.map((entry) => <FileEntry key={entry.value} entry={entry} expanded={expanded} />)}
    </Tree>
  );
}
```
<!-- /example -->

### Basic: open a document on Enter or a click

A tree without selection. A click on a folder row, or Enter on a folder, opens and closes it. The row of each document, its `TreeItemLabel`, has an `onClick` that opens the document beside the tree, and Enter clicks the same row. The open document has `aria-current="true"` on its item, and a class on its row marks it visually. The handler is on the row, not on `TreeItem`: an item contains its children, so an `onClick` on it would also run for clicks on every item inside it.

<!-- example: tree/document-browser.tsx -->
```tsx
import { useState } from 'react';
import { Heading, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

interface Doc {
  value: string
  title: string
  summary: string
}

const folders = [
  {
    value: 'product',
    name: 'Product',
    docs: [
      { value: 'roadmap', title: 'Roadmap', summary: 'Three themes for the next two quarters: faster search, shared views and offline mode.' },
      { value: 'pricing', title: 'Pricing', summary: 'The Team plan moves to per-seat billing from March; existing workspaces keep their price for a year.' },
    ],
  },
  {
    value: 'team',
    name: 'Team',
    docs: [
      { value: 'onboarding', title: 'Onboarding', summary: 'A new teammate pairs with a buddy for the first two weeks and ships a small fix by Friday.' },
      { value: 'rituals', title: 'Rituals', summary: 'Planning on Mondays, demos every other Thursday, and a written retro at the end of each cycle.' },
    ],
  },
];

export default function DocumentBrowser() {
  const [opened, setOpened] = useState<Doc>(folders[0].docs[0]);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--spacing-12)', width: '100%' }}>
      <Tree aria-label='Documents' size='sm' defaultExpanded={['product']} className='documentTree' style={{ flex: '1 1 180px', maxWidth: 240 }}>
        {folders.map((folder) => (
          <TreeItem key={folder.value} value={folder.value}>
            <TreeItemLabel>
              <TreeItemTrigger>
                <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
              </TreeItemTrigger>
              {folder.name}
            </TreeItemLabel>
            <TreeGroup>
              {folder.docs.map((doc) => (
                <TreeItem key={doc.value} value={doc.value} aria-current={doc.value === opened.value ? 'true' : undefined}>
                  <TreeItemLabel className={doc.value === opened.value ? 'openedDocument' : undefined} onClick={() => setOpened(doc)}>
                    {doc.title}
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
        ))}
      </Tree>
      <article aria-live='polite' style={{ flex: '2 1 220px', display: 'grid', gap: 'var(--spacing-4)', minWidth: 0 }}>
        <Heading as='h3' textStyle='title'>{opened.title}</Heading>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>{opened.summary}</Text>
      </article>
    </div>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: expand and collapse all

`expanded` is controlled, so "Expand all" sets it to the values of every item with children and "Collapse all" to an empty array. The arrow keys, the clicks and `*` still change it through `onChangeExpanded`.

<!-- example: tree/expand-all.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const branches = ['general', 'members', 'roles', 'billing'];

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
  </TreeItemTrigger>
);

export default function ExpandAll() {
  const titleId = useId();
  const [expanded, setExpanded] = useState(['general']);

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <Text id={titleId} textStyle='label-lg'>Settings</Text>
        <div style={{ display: 'flex', gap: 'var(--spacing-2)', flexShrink: 0 }}>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setExpanded(branches)}>
            Expand all
          </Button>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setExpanded([])}>
            Collapse all
          </Button>
        </div>
      </div>
      <Tree aria-labelledby={titleId} size='sm' expanded={expanded} onChangeExpanded={setExpanded}>
        <TreeItem value='general'>
          <TreeItemLabel>{chevron}General</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='name'><TreeItemLabel>Name and logo</TreeItemLabel></TreeItem>
            <TreeItem value='language'><TreeItemLabel>Language and region</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='members'>
          <TreeItemLabel>{chevron}Members</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='invitations'><TreeItemLabel>Invitations</TreeItemLabel></TreeItem>
            <TreeItem value='roles'>
              <TreeItemLabel>{chevron}Roles</TreeItemLabel>
              <TreeGroup>
                <TreeItem value='admins'><TreeItemLabel>Admins</TreeItemLabel></TreeItem>
                <TreeItem value='editors'><TreeItemLabel>Editors</TreeItemLabel></TreeItem>
              </TreeGroup>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='billing'>
          <TreeItemLabel>{chevron}Billing</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='plan'><TreeItemLabel>Plan</TreeItemLabel></TreeItem>
            <TreeItem value='invoices'><TreeItemLabel>Invoices</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    </section>
  );
}
```
<!-- /example -->

### Controlled/Stateful: several folders selected

`multiple` makes `value` an array. A click or Space selects and deselects one folder, Shift with the arrows extends the selection, and Control+A (Command+A on macOS) selects every folder, including the ones inside closed folders. The count below the tree follows `value`, and "Clear" empties it.

<!-- example: tree/offline-folders.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
  </TreeItemTrigger>
);

export default function OfflineFolders() {
  const titleId = useId();
  const [selected, setSelected] = useState(['icons', 'guides']);

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
        <Text id={titleId} textStyle='label-lg'>Available offline</Text>
        <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setSelected([])}>
          Clear
        </Button>
      </div>
      <Tree aria-labelledby={titleId} size='sm' multiple value={selected} onChangeValue={setSelected} defaultExpanded={['design', 'docs']}>
        <TreeItem value='design'>
          <TreeItemLabel>{chevron}Design</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='icons'><TreeItemLabel>Icons</TreeItemLabel></TreeItem>
            <TreeItem value='illustrations'><TreeItemLabel>Illustrations</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='docs'>
          <TreeItemLabel>{chevron}Docs</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='guides'><TreeItemLabel>Guides</TreeItemLabel></TreeItem>
            <TreeItem value='api'><TreeItemLabel>API reference</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='releases'><TreeItemLabel>Releases</TreeItemLabel></TreeItem>
      </Tree>
      <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
        {selected.length === 1 ? '1 folder will sync' : `${selected.length} folders will sync`}
      </Text>
    </section>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: pick a destination folder

A single selection picks where a file goes. A click on a folder row selects it, and only the trigger opens and closes it, so choosing a parent folder does not open it. The path of the selected folder is shown under the tree, and "Move here" uses `value`.

<!-- example: tree/destination-folder.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, Icon, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon, FolderIcon } from '@vega-ui/icons';
import './examples.css';

interface Folder {
  value: string
  name: string
  children?: Folder[]
}

const folders: Folder[] = [
  {
    value: 'finance',
    name: 'Finance',
    children: [
      { value: 'invoices', name: 'Invoices' },
      { value: 'reports', name: 'Reports' },
    ],
  },
  {
    value: 'marketing',
    name: 'Marketing',
    children: [
      { value: 'campaigns', name: 'Campaigns' },
    ],
  },
  { value: 'archive', name: 'Archive' },
];

const paths: Record<string, string> = {
  finance: 'Finance',
  invoices: 'Finance / Invoices',
  reports: 'Finance / Reports',
  marketing: 'Marketing',
  campaigns: 'Marketing / Campaigns',
  archive: 'Archive',
};

function FolderItem({ folder }: { folder: Folder }) {
  return (
    <TreeItem value={folder.value}>
      <TreeItemLabel>
        {folder.children && (
          <TreeItemTrigger>
            <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
          </TreeItemTrigger>
        )}
        <Icon size='sm' style={{ color: 'var(--label-secondary)', flexShrink: 0 }}><FolderIcon /></Icon>
        {folder.name}
      </TreeItemLabel>
      {folder.children && (
        <TreeGroup>
          {folder.children.map((child) => <FolderItem key={child.value} folder={child} />)}
        </TreeGroup>
      )}
    </TreeItem>
  );
}

export default function DestinationFolder() {
  const titleId = useId();
  const [destination, setDestination] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);

  const status = () => {
    if (moved !== null) return `Moved to ${paths[moved]}`;
    if (destination !== null) return paths[destination];

    return 'Choose a folder';
  };

  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 360 }}>
      <Text id={titleId} textStyle='label-lg'>Move “Q3 report.pdf” to</Text>
      <Tree
        aria-labelledby={titleId}
        size='sm'
        value={destination}
        onChangeValue={(value) => {
          setDestination(value);
          setMoved(null);
        }}
        defaultExpanded={['finance']}
      >
        {folders.map((folder) => <FolderItem key={folder.value} folder={folder} />)}
      </Tree>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
        <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)', minWidth: 0 }}>
          {status()}
        </Text>
        <Button size='sm' disabled={destination === null} onClick={() => setMoved(destination)} style={{ flexShrink: 0 }}>
          Move here
        </Button>
      </div>
    </section>
  );
}
```
<!-- /example -->

## Layout/Overlay

### Layout/Overlay: handbook from nested data

The `MyTree` recipe renders a nested array of any depth. The selected page is passed as `defaultValue`, and its parent is in `defaultExpanded`, so the selected item is visible on the first render.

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

## Disabled

### Disabled: folder available to admins only

The "Legal" item is `disabled`: it takes the focus, so keyboard users still find it, but it does not open or get selected. `aria-describedby` points at the helper text that says why, and the lock icon repeats it for sighted users.

<!-- example: tree/locked-folder.tsx -->
```tsx
import { useId } from 'react';
import { HelperText, Icon, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon, LockIcon } from '@vega-ui/icons';
import './examples.css';

const chevron = (
  <TreeItemTrigger>
    <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
  </TreeItemTrigger>
);

export default function LockedFolder() {
  const hintId = useId();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      <Tree aria-label='Project folders' defaultValue='drafts' defaultExpanded={['team']}>
        <TreeItem value='team'>
          <TreeItemLabel>{chevron}Team</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='drafts'><TreeItemLabel>Drafts</TreeItemLabel></TreeItem>
            <TreeItem value='published'><TreeItemLabel>Published</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='legal' disabled aria-describedby={hintId}>
          <TreeItemLabel>
            {chevron}
            Legal
            <Icon size='xs' style={{ marginInlineStart: 'auto', flexShrink: 0 }}><LockIcon /></Icon>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value='contracts'><TreeItemLabel>Contracts</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value='assets'><TreeItemLabel>Assets</TreeItemLabel></TreeItem>
      </Tree>
      <HelperText id={hintId}>Legal is available to admins only.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: children loaded when a year opens

Each year starts with an empty `TreeGroup` marked `aria-busy` and a placeholder row of your own: an `<li role="none">` with a spinner and "Loading…". `onChangeExpanded` starts loading a year the first time it opens; when the months arrive they replace the placeholder and `aria-busy` turns `false`. The placeholder is not an item: the arrow keys skip it, and a click on it does not open, close or select the year.

<!-- example: tree/lazy-loading.tsx -->
```tsx
import { useRef, useState } from 'react';
import { Icon, Spinner, Text, Tree, TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const years = ['2026', '2025', '2024'];

const reports: Record<string, string[]> = {
  2026: ['January', 'February', 'March'],
  2025: ['October', 'November', 'December'],
  2024: ['Annual summary'],
};

export default function LazyLoading() {
  const [loaded, setLoaded] = useState<Record<string, string[]>>({});
  const requested = useRef(new Set<string>());

  const load = (year: string) => {
    if (requested.current.has(year)) return;

    requested.current.add(year);
    setTimeout(() => setLoaded((current) => ({ ...current, [year]: reports[year] })), 1200);
  };

  return (
    <Tree aria-label='Monthly reports' onChangeExpanded={(expanded) => expanded.forEach(load)} style={{ width: '100%', maxWidth: 320 }}>
      {years.map((year) => {
        const months = loaded[year];

        return (
          <TreeItem key={year} value={year}>
            <TreeItemLabel>
              <TreeItemTrigger>
                <Icon width='1em' height='1em'><ChevronRightIcon /></Icon>
              </TreeItemTrigger>
              {year}
            </TreeItemLabel>
            <TreeGroup aria-busy={months === undefined}>
              {months === undefined
                ? (
                    <li role='none' className='treeLoadingRow'>
                      <Spinner size={2} aria-hidden />
                      <Text textStyle='body-sm'>Loading…</Text>
                    </li>
                  )
                : months.map((month) => (
                    <TreeItem key={month} value={`${year}-${month}`}>
                      <TreeItemLabel>{month} {year}</TreeItemLabel>
                    </TreeItem>
                  ))}
            </TreeGroup>
          </TreeItem>
        );
      })}
    </Tree>
  );
}
```
<!-- /example -->
