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
