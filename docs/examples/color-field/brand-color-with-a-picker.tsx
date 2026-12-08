import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  HelperText,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

const presets = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
];

export default function BrandColorWithAPicker() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='brand-color'>Brand color</Label>
      <ColorField defaultValue='#3b82f6'>
        <Popover role='dialog' placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Choose brand color'>
              <ColorSwatch size='xs' />
            </ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent aria-label='Choose brand color'>
            <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 232 }}>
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
              <ColorSwatchPicker name='brand-color-preset' aria-label='Presets' size='sm'>
                {presets.map(({ name, value }) => <ColorSwatchPickerItem key={value} value={value} aria-label={name} />)}
              </ColorSwatchPicker>
            </div>
          </PopoverContent>
        </Popover>
        <ColorFieldInput id='brand-color' placeholder='#rrggbb' aria-describedby='brand-color-hint' />
      </ColorField>
      <HelperText id='brand-color-hint'>Buttons and links use it. Type a hex like #3b82f6 or pick it.</HelperText>
    </div>
  );
}
