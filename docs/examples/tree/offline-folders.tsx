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
