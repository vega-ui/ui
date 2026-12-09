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
        <Text id={titleId} size={3} fontWeight={500}>Settings</Text>
        <div style={{ display: 'flex', gap: 'var(--spacing-2)', flexShrink: 0 }}>
          <Button size='xs' variant='secondary' appearance='ghost' onClick={() => setExpanded(branches)}>
            Expand all
          </Button>
          <Button size='xs' variant='secondary' appearance='ghost' onClick={() => setExpanded([])}>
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
