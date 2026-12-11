import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorSlider, ColorSliderProps } from './ColorSlider';
import { ColorSliderThumb, ColorSliderTrack } from './components';
import { SliderThumb, SliderThumbInput } from '../Slider';

const meta: Meta<ColorSliderProps> = {
  title: 'Form/Color/ColorSlider',
  component: ColorSlider,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    channel: { control: 'select', options: ['hue', 'saturation', 'brightness', 'red', 'green', 'blue', 'alpha'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'radio', options: ['horizontal', 'vertical'] },
    alpha: { control: 'boolean' },
    colorSpace: { control: 'radio', options: ['limited-srgb', 'display-p3'] },
    disabled: { control: 'boolean' },
  },
  args: { channel: 'hue', defaultValue: '#3b82f6' },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ColorSlider {...args} style={args.orientation === 'vertical' ? { height: 200 } : { width: 240 }}>
      <ColorSliderTrack />
      <SliderThumb>
        <SliderThumbInput aria-label={args.channel} />
        <ColorSliderThumb />
      </SliderThumb>
    </ColorSlider>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 24, alignItems: 'center' }}>
      {(['hue', 'saturation', 'brightness', 'red', 'green', 'blue', 'alpha'] as const).flatMap((channel) => (['sm', 'md', 'lg'] as const).map((size) => (
        <ColorSlider key={`${channel}-${size}`} channel={channel} size={size} defaultValue='#3b82f680' alpha style={{ width: 200 }} title={`${channel} / ${size}`}>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label={channel} />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      )))}
      <ColorSlider channel='hue' orientation='vertical' defaultValue='#3b82f6' style={{ height: 160 }} disabled>
        <ColorSliderTrack />
        <SliderThumb>
          <SliderThumbInput aria-label='hue disabled' />
          <ColorSliderThumb />
        </SliderThumb>
      </ColorSlider>
    </div>
  ),
};
