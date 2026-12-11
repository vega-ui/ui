import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorPicker, ColorPickerProps } from './ColorPicker';
import { ColorArea, ColorAreaInput, ColorAreaThumb } from '../ColorArea';
import { ColorSlider, ColorSliderThumb, ColorSliderTrack } from '../ColorSlider';
import { ColorSwatch } from '../ColorSwatch';
import { ColorSwatchPicker, ColorSwatchPickerItem } from '../ColorSwatchPicker';
import { SliderThumb, SliderThumbInput } from '../Slider';

const meta: Meta<ColorPickerProps> = {
  title: 'Form/Color/ColorPicker',
  component: ColorPicker,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    alpha: { control: 'boolean' },
    colorSpace: { control: 'radio', options: ['limited-srgb', 'display-p3'] },
  },
  args: { defaultValue: '#3b82f6' },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ColorPicker {...args}>
      <div style={{ display: 'grid', gap: 16, width: 240 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <ColorSlider channel='hue' size='lg'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Hue' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
        {args.alpha && (
          <ColorSlider channel='alpha' size='lg'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Opacity' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        )}
        <ColorSwatch style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
        <ColorSwatchPicker name='presets' aria-label='Presets' size='sm'>
          {['#ff3b30', '#ff9500', '#34c759', '#007aff', '#af52de'].map((color) => <ColorSwatchPickerItem key={color} value={color} aria-label={color} />)}
        </ColorSwatchPicker>
      </div>
    </ColorPicker>
  ),
};
