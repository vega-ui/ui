import type { Meta, StoryObj } from '@storybook/react-vite';
import { Breadcrumb, BreadcrumbProps } from './Breadcrumb';
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from './components';
import { Icon } from '../Icon';
import { ChevronRight } from '@vega-ui/icons';

const chevron = <Icon width='0.5em' height='1em'><ChevronRight viewBox='6 0 12 24' /></Icon>;

const meta = {
  title: 'Navigation/Breadcrumb',
  component: Breadcrumb,
  subcomponents: {
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbSeparator,
  },
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'radio',
      options: ['xs', 'sm', 'md', 'lg', 'xl'] as BreadcrumbProps['size'][],
    },
  },
  args: {
    'aria-label': 'Breadcrumb',
    children: (
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href='?page=home'>Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>{chevron}</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='?page=projects'>Projects</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>{chevron}</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='?page=spring-release'>Spring release</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>{chevron}</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href='?page=tasks' current>Tasks</BreadcrumbLink></BreadcrumbItem>
      </BreadcrumbList>
    ),
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: BreadcrumbProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {sizes.map((size) => (
        <Breadcrumb key={size} aria-label={`Breadcrumb ${size}`} size={size}>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href='?page=home'>Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>{chevron}</BreadcrumbSeparator>
            <BreadcrumbItem><BreadcrumbLink href='?page=settings'>Settings</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem><BreadcrumbLink href='?page=roles' current>Roles</BreadcrumbLink></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ))}
    </div>
  ),
};

export const LongTrail: Story = {
  parameters: {
    docs: {
      description: {
        story: 'The trail stays on one line, and a name that does not fit is shortened with an ellipsis while the short names keep their width.',
      },
    },
  },
  render: (args) => (
    <div style={{ inlineSize: 320 }}>
      <Breadcrumb {...args}>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href='?page=home'>Home</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator>{chevron}</BreadcrumbSeparator>
          <BreadcrumbItem><BreadcrumbLink href='?page=spring-release'>Spring release</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator>{chevron}</BreadcrumbSeparator>
          <BreadcrumbItem><BreadcrumbLink href='?page=report' current>Quarterly revenue report for the European region</BreadcrumbLink></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  ),
};
