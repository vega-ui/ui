# Tree Patterns

## File Browser Beside A Preview

When to use:

- A panel lists folders and documents, and the document opened from it is shown next to it.

Composition notes:

- Leave the tree without selection, so a click on a folder row opens and closes it.
- Put the open action on the `onClick` of each document's `TreeItemLabel`; Enter clicks the same row, so keyboard users open documents with Enter.
- Mark the open document with `aria-current="true"` on its item and a class on its row, and keep the tree narrow beside the content.

Trade-offs:

- Good when opening is the main thing users do with an item.
- Weak fit when users also pick several items to act on: add selection, and move the open action to a separate control.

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

## Picking A Folder

When to use:

- A dialog or a panel asks where to save, move or copy something.

Composition notes:

- Use a single selection with `value` and `onChangeValue`; the row selects, and only the trigger opens a folder, so picking a parent does not open it.
- Show the path of the selected folder next to the tree and enable the confirming button from `value`.
- Open the folders users start from with `defaultExpanded`, as the example opens Finance.

Trade-offs:

- Good for deep hierarchies where a flat list of paths would be long.
- Weak fit for two or three folders: a [Select](../select/) or [Radio](../radio/) group is quicker.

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

## Settings Sections With Expand And Collapse All

When to use:

- A long outline of sections where users switch between seeing everything and seeing only the top level.

Composition notes:

- Control `expanded` and set it to every item with children, or to an empty array, from the buttons above the tree.
- Keep the buttons small and quiet, next to the tree's heading.

Trade-offs:

- Good for outlines users scan as a whole.
- Weak fit for large or lazy trees: expanding everything shows and loads every level.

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

## Sidebar Navigation Without A Tree

When to use:

- A sidebar lists the pages of a site or an app, grouped into sections that open and close.

Composition notes:

- Do not use `Tree`: the items are links to pages. Use a `<nav>` with an accessible name and nested lists of links, the WAI-ARIA disclosure navigation pattern.
- Make each section a [Collapsible](../collapsible/) whose trigger is a button; the links stay in the normal Tab order and open in a new tab as users expect.
- Mark the link of the current page with `aria-current="page"` and give it the selected look.

Trade-offs:

- Good for navigation: links are announced as links, Tab reaches each of them, and the URL is the state.
- Weak fit for very deep or very long structures: every open link is a Tab stop. Split such navigation into pages, or add a search.

<!-- example: tree/sidebar-navigation.tsx -->
```tsx
import { useState, type MouseEvent } from 'react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Icon } from '@vega-ui/react';
import { ChevronRightIcon } from '@vega-ui/icons';
import './examples.css';

const sections = [
  { title: 'Projects', links: [{ href: '#spring-release', label: 'Spring release' }, { href: '#website', label: 'Website' }] },
  { title: 'Reports', links: [{ href: '#weekly', label: 'Weekly' }, { href: '#quarterly', label: 'Quarterly' }] },
  { title: 'Settings', links: [{ href: '#general', label: 'General' }, { href: '#members', label: 'Members' }] },
];

const listStyle = { display: 'grid', gap: 'var(--spacing-1)', margin: 0, padding: 0, listStyle: 'none' };

export default function SidebarNavigation() {
  const [current, setCurrent] = useState('#spring-release');

  const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setCurrent(event.currentTarget.getAttribute('href') ?? '');
  };

  const link = (href: string, label: string) => (
    <Button
      asChild
      size='sm'
      variant='secondary'
      appearance={href === current ? 'ghost' : 'transparent'}
      style={{ justifyContent: 'flex-start', width: '100%' }}
    >
      <a href={href} aria-current={href === current ? 'page' : undefined} onClick={navigate}>{label}</a>
    </Button>
  );

  return (
    <nav aria-label='Workspace' style={{ width: '100%', maxWidth: 240 }}>
      <ul style={listStyle}>
        {sections.map((section) => (
          <li key={section.title}>
            <Collapsible defaultOpen>
              <CollapsibleTrigger asChild>
                <Button size='sm' variant='secondary' appearance='transparent' className='sidebarSection' style={{ justifyContent: 'flex-start', width: '100%' }}>
                  <Icon width='1em' height='1em' className='directionalIcon'><ChevronRightIcon /></Icon>
                  {section.title}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ul style={{ ...listStyle, paddingInlineStart: 'var(--spacing-10)', paddingBlockStart: 'var(--spacing-1)' }}>
                  {section.links.map((item) => <li key={item.href}>{link(item.href, item.label)}</li>)}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```
<!-- /example -->
