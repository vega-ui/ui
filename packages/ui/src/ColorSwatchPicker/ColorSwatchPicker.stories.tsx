import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorSwatchPicker, ColorSwatchPickerProps } from './ColorSwatchPicker';
import { ColorSwatchPickerItem } from './components';

const COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
  ['#8e8e9380', 'Translucent gray'],
] as const;

const meta: Meta<ColorSwatchPickerProps> = {
  title: 'Form/Color/ColorSwatchPicker',
  component: ColorSwatchPicker,
  subcomponents: { ColorSwatchPickerItem },
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    disabled: { control: 'boolean' },
  },
  args: {
    'aria-label': 'Accent color',
    name: 'accent',
    defaultValue: '#007aff',
    children: [
      <ColorSwatchPickerItem key='none' value='' aria-label='No color' />,
      ...COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />),
    ],
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: ColorSwatchPickerProps['size'][] = ['xs', 'sm', 'md', 'lg', 'xl'];
const rows = [1, 0.25].flatMap((ratio) => [false, true].flatMap((disabled) => [false, true].map((invalid) => ({ ratio, disabled, invalid }))));

export const Playground: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {rows.map((row) => sizes.map((size) => {
        const name = `ratio ${row.ratio}${row.disabled ? ' / disabled' : ''}${row.invalid ? ' / invalid' : ''} / ${size}`;

        return (
          <ColorSwatchPicker key={name} name={name} aria-label={name} title={name} style={{ '--color-swatch-br-ratio': row.ratio } as CSSProperties} size={size} disabled={row.disabled} defaultValue='#34c759'>
            {COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} aria-invalid={row.invalid || undefined} />)}
          </ColorSwatchPicker>
        );
      }))}
    </div>
  ),
};
