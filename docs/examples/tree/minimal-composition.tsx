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
