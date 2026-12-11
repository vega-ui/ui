import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorArea, ColorAreaProps } from './ColorArea';
import { ColorAreaInput, ColorAreaThumb } from './components';

const meta: Meta<ColorAreaProps> = {
  title: 'Form/Color/ColorArea',
  component: ColorArea,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    alpha: { control: 'boolean' },
    colorSpace: { control: 'radio', options: ['limited-srgb', 'display-p3'] },
    disabled: { control: 'boolean' },
  },
  args: { defaultValue: '#3b82f6' },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ColorArea {...args} style={{ width: 240 }}>
      <ColorAreaThumb />
      <ColorAreaInput axis='x' aria-label='Saturation' />
      <ColorAreaInput axis='y' aria-label='Brightness' />
    </ColorArea>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 24 }}>
      {[false, true].flatMap((disabled) => ['#3b82f6', '#000000', '#ffffff'].map((color) => (
        <ColorArea key={`${color}-${disabled}`} defaultValue={color} disabled={disabled} title={`${color}${disabled ? ' / disabled' : ''}`} style={{ width: 160 }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
      )))}
    </div>
  ),
};
