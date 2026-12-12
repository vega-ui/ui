import type { Meta, StoryObj } from '@storybook/react-vite';
import { KbdShortcut } from './KbdShortcut';
import { Kbd } from '../Kbd';
import { TextStyle } from '../Text';

const textStyles: TextStyle[] = ['caption', 'body-sm', 'body', 'body-lg', 'label-sm', 'label', 'label-lg', 'title-sm', 'title', 'title-lg', 'heading-sm', 'heading', 'heading-lg', 'display'];

const meta = {
  title: 'Typography/KbdShortcut',
  component: KbdShortcut,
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
    children: [<Kbd key='shift'>⇧</Kbd>, <Kbd key='command'>⌘</Kbd>, <Kbd key='n'>N</Kbd>],
  },
} satisfies Meta<typeof KbdShortcut>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      {textStyles.map((textStyle) => (
        <div key={textStyle} style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <KbdShortcut textStyle={textStyle}>
            <Kbd>⇧</Kbd><Kbd>⌘</Kbd><Kbd>N</Kbd>
          </KbdShortcut>
          <KbdShortcut textStyle={textStyle}>
            <Kbd>Ctrl</Kbd>+<Kbd>Alt</Kbd>+<Kbd>Delete</Kbd>
          </KbdShortcut>
          <Kbd textStyle={textStyle}>{`/ ${textStyle}`}</Kbd>
        </div>
      ))}
    </div>
  ),
};
