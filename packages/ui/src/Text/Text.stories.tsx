import type { Meta, StoryObj } from '@storybook/react-vite';

import { Text } from './Text';
import { TextStyle } from './types';

const textStyles: TextStyle[] = ['caption', 'body-sm', 'body', 'body-lg', 'label-sm', 'label', 'label-lg', 'title-sm', 'title', 'title-lg', 'heading-sm', 'heading', 'heading-lg', 'display'];

const meta = {
  title: 'Typography/Text',
  component: Text,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/bcj4NcXIOZNwLIAzNFRnkt/vega-ui--Community-?node-id=0-1470&t=2RYEGgF9z3n5SpP5-11',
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
    children: 'The quick brown fox jumps over the lazy dog.',
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {textStyles.map((textStyle) => (
        <Text key={textStyle} {...args} textStyle={textStyle}>{`${textStyle}: ${args.children}`}</Text>
      ))}
    </div>
  ),
};
