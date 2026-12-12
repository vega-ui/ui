import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './Kbd';
import { TextStyle } from '../Text';

const textStyles: TextStyle[] = ['caption', 'body-sm', 'body', 'body-lg', 'label-sm', 'label', 'label-lg', 'title-sm', 'title', 'title-lg', 'heading-sm', 'heading', 'heading-lg', 'display'];

const meta = {
  title: 'Typography/Kbd',
  component: Kbd,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    textStyle: {
      control: 'select',
      options: textStyles,
    },
  },
  args: {
    children: 'Esc',
  },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      {textStyles.map((textStyle) => (
        <div key={textStyle} style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <Kbd textStyle={textStyle}>Esc</Kbd>
          <Kbd textStyle={textStyle}>⌘</Kbd>
          <Kbd textStyle={textStyle}>Shift</Kbd>
          <Kbd textStyle={textStyle}>{`/ ${textStyle}`}</Kbd>
        </div>
      ))}
    </div>
  ),
};
