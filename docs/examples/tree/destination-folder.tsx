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
