import type { Meta, StoryObj } from '@storybook/react-vite';
import { KbdShortcut } from './KbdShortcut';
import { Kbd } from '../Kbd';
import { TextSize } from '../Text';

const sizes: TextSize[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const meta = {
  title: 'Typography/KbdShortcut',
  component: KbdShortcut,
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
    children: [<Kbd key='shift'>⇧</Kbd>, <Kbd key='command'>⌘</Kbd>, <Kbd key='n'>N</Kbd>],
  },
} satisfies Meta<typeof KbdShortcut>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      {sizes.map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <KbdShortcut size={size}>
            <Kbd>⇧</Kbd><Kbd>⌘</Kbd><Kbd>N</Kbd>
          </KbdShortcut>
          <KbdShortcut size={size}>
            <Kbd>Ctrl</Kbd>+<Kbd>Alt</Kbd>+<Kbd>Delete</Kbd>
          </KbdShortcut>
          <Kbd size={size}>{`/ ${size}`}</Kbd>
        </div>
      ))}
    </div>
  ),
};
