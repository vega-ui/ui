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
