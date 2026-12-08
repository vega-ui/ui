import {
  Button,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

const presets = [
  { name: 'No color', value: '' },
  { name: 'Sky', value: '#0ea5e9' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Emerald', value: '#10b981' },
];

export default function ColorPickerInAPopover() {
  return (
    <ColorPicker defaultValue='#6366f1'>
      <Popover role='dialog' placement='bottom-start'>
        <PopoverTrigger asChild>
          <Button size='xs' variant='secondary' appearance='ghost' style={{ gap: 'var(--spacing-3)' }}>
            <ColorSwatch size='xs' />
            Cover color
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label='Cover color'>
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
            <ColorSwatchPicker name='cover-preset' aria-label='Preset colors' size='xs'>
              {presets.map((color) => (
                <ColorSwatchPickerItem key={color.value} value={color.value} aria-label={color.name} />
              ))}
            </ColorSwatchPicker>
          </div>
        </PopoverContent>
      </Popover>
    </ColorPicker>
  );
}
