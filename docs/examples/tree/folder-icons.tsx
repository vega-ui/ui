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
