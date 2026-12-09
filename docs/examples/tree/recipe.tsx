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
