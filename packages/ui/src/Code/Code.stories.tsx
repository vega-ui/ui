import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code } from './Code';
import { TextStyle } from '../Text';

const textStyles: TextStyle[] = ['caption', 'body-sm', 'body', 'body-lg', 'label-sm', 'label', 'label-lg', 'title-sm', 'title', 'title-lg', 'heading-sm', 'heading', 'heading-lg', 'display'];

const meta = {
  title: 'Typography/Code',
  component: Code,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/bcj4NcXIOZNwLIAzNFRnkt/vega-ui--Community-?node-id=0-1572&t=2RYEGgF9z3n5SpP5-4',
    },
  },
  tags: ['autodocs'],
  argTypes: {
    textStyle: {
      control: 'select',
      options: textStyles,
    },
  },
  args: {
    children: 'sudo apt-get update',
  },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      {textStyles.map((textStyle) => (
        <Code key={textStyle} textStyle={textStyle}>{`sudo apt-get update / ${textStyle}`}</Code>
      ))}
    </div>
  ),
};

export const LongPath: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <Code>/Users/someone/projects/very-long-repository-name/packages/ui/src/components/DeeplyNestedComponent/index.tsx</Code>
    </div>
  ),
};
