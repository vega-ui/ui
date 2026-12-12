import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading } from './Heading';
import { TextStyle } from '../Text';

const textStyles: TextStyle[] = ['caption', 'body-sm', 'body', 'body-lg', 'label-sm', 'label', 'label-lg', 'title-sm', 'title', 'title-lg', 'heading-sm', 'heading', 'heading-lg', 'display'];

const meta = {
  title: 'Typography/Heading',
  component: Heading,
  parameters: {
    layout: 'centered',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/bcj4NcXIOZNwLIAzNFRnkt/vega-ui--Community-?node-id=0-1521&t=2RYEGgF9z3n5SpP5-4',
    },
  },
  tags: ['autodocs'],
  argTypes: {
    as: {
      control: 'radio',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    },
    textStyle: {
      control: 'select',
      options: textStyles,
    },
  },
  args: {
    children: 'Heading',
  },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {textStyles.map((textStyle) => (
        <Heading key={textStyle} as='h2' textStyle={textStyle}>{`Heading / ${textStyle}`}</Heading>
      ))}
    </div>
  ),
};
