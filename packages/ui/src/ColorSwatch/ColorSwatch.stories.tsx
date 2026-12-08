import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorSwatch, ColorSwatchProps } from './ColorSwatch';

const meta: Meta<ColorSwatchProps> = {
  title: 'Form/Color/ColorSwatch',
  component: ColorSwatch,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    color: { control: 'color' },
  },
  args: { color: '#3b82f6' },
};

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: ColorSwatchProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];
const colors = ['#3b82f6', '#3b82f680', 'transparent', ''];

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${sizes.length}, auto)`, gap: 24, alignItems: 'center', justifyItems: 'center' }}>
      {[1, 0.25].flatMap((ratio) => colors.map((color) => sizes.map((size) => (
        <ColorSwatch key={`${ratio}-${color}-${size}`} size={size} color={color} title={`ratio ${ratio} / ${color} / ${size}`} style={{ '--color-swatch-br-ratio': ratio } as CSSProperties} />
      ))))}
    </div>
  ),
};
