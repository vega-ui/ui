import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorField, ColorFieldProps } from './ColorField';
import { ColorFieldInput, ColorFieldTrigger } from './components';
import { ColorArea, ColorAreaInput, ColorAreaThumb } from '../ColorArea';
import { ColorSlider, ColorSliderThumb, ColorSliderTrack } from '../ColorSlider';
import { ColorSwatch } from '../ColorSwatch';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover';
import { SliderThumb, SliderThumbInput } from '../Slider';

const meta: Meta<ColorFieldProps> = {
  title: 'Form/Color/ColorField',
  component: ColorField,
  subcomponents: { ColorFieldInput, ColorFieldTrigger },
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    alpha: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
  args: { defaultValue: '#3b82f6' },
};

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: ColorFieldProps['size'][] = ['sm', 'md', 'lg'];

export const Playground: Story = {
  render: (args) => (
    <ColorField {...args}>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <ColorFieldTrigger square aria-label='Choose color'>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Choose color'>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
            <ColorArea style={{ width: '100%' }}>
              <ColorAreaThumb />
              <ColorAreaInput axis='x' aria-label='Saturation' />
              <ColorAreaInput axis='y' aria-label='Brightness' />
            </ColorArea>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label='Hue' />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          </div>
        </PopoverContent>
      </Popover>
      <ColorFieldInput aria-label='Color' placeholder='#rrggbb' />
    </ColorField>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${sizes.length}, 200px)`, gap: 24 }}>
      {[{}, { disabled: true }, { readOnly: true }, { defaultValue: '#12' }].flatMap((state, row) => sizes.map((size) => (
        <ColorField key={`${row}-${size}`} size={size} defaultValue='#3b82f6' {...state}>
          <ColorFieldTrigger square aria-label='Choose color'>
            <ColorSwatch size='xs' />
          </ColorFieldTrigger>
          <ColorFieldInput aria-label='Color' placeholder='#rrggbb' />
        </ColorField>
      )))}
    </div>
  ),
};
