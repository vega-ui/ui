import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronRightIcon } from '@vega-ui/icons';

import { Tree, TreeProps } from './Tree';
import { TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from './components';
import { Icon } from '../Icon';

const chevron = <TreeItemTrigger><Icon width='1em' height='1em'><ChevronRightIcon /></Icon></TreeItemTrigger>;

const files = (
  <>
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
        <TreeItem value='index'><TreeItemLabel>index.ts</TreeItemLabel></TreeItem>
      </TreeGroup>
    </TreeItem>
    <TreeItem value='docs'>
      <TreeItemLabel>{chevron}docs</TreeItemLabel>
      <TreeGroup>
        <TreeItem value='guide'><TreeItemLabel>guide.md</TreeItemLabel></TreeItem>
      </TreeGroup>
    </TreeItem>
    <TreeItem value='archive' disabled>
      <TreeItemLabel>{chevron}archive</TreeItemLabel>
      <TreeGroup>
        <TreeItem value='old'><TreeItemLabel>old.md</TreeItemLabel></TreeItem>
      </TreeGroup>
    </TreeItem>
    <TreeItem value='readme'><TreeItemLabel>README.md</TreeItemLabel></TreeItem>
  </>
);

const meta = {
  title: 'Navigation/Tree',
  component: Tree,
  subcomponents: {
    TreeItem,
    TreeItemLabel,
    TreeItemTrigger,
    TreeGroup,
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'radio',
      options: ['xs', 'sm', 'md', 'lg', 'xl'] as TreeProps['size'][],
    },
    disabled: { control: 'boolean' },
    typeahead: { control: 'boolean' },
  },
  args: {
    'aria-label': 'Files',
    defaultExpanded: ['src'],
    defaultValue: 'index',
    style: { inlineSize: 280 },
    children: files,
  },
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: TreeProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 220px)', gap: 24, alignItems: 'start' }}>
      {sizes.map((size) => (
        <Tree key={size} aria-label={`Files ${size}`} size={size} defaultExpanded={['src', 'components']} defaultValue='dialog'>
          {files}
        </Tree>
      ))}
    </div>
  ),
};

export const Multiple: Story = {
  render: () => (
    <Tree aria-label='Files' multiple defaultValue={['button', 'index']} defaultExpanded={['src', 'components']} style={{ inlineSize: 280 }}>
      {files}
    </Tree>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir='rtl'>
      <Tree aria-label='Files' defaultExpanded={['src', 'components']} defaultValue='dialog' style={{ inlineSize: 280 }}>
        {files}
      </Tree>
    </div>
  ),
};

export const LongLabels: Story = {
  render: () => (
    <Tree aria-label='Files' defaultExpanded={['reports']} style={{ inlineSize: 220 }}>
      <TreeItem value='reports'>
        <TreeItemLabel>{chevron}Quarterly reports and forecasts for every region</TreeItemLabel>
        <TreeGroup>
          <TreeItem value='summary'><TreeItemLabel>Summary of the second quarter with notes from the review.pdf</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
    </Tree>
  ),
};
