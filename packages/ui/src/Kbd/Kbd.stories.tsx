import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './Kbd';
import { TextSize } from '../Text';

const sizes: TextSize[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const meta = {
  title: 'Typography/Kbd',
  component: Kbd,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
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
      {sizes.map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <Kbd size={size}>Esc</Kbd>
          <Kbd size={size}>⌘</Kbd>
          <Kbd size={size}>Shift</Kbd>
          <Kbd size={size}>{`/ ${size}`}</Kbd>
        </div>
      ))}
    </div>
  ),
};
