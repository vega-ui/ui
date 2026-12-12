import {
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
  Heading,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const presets = [
  { name: 'Blue', value: '#007aff' },
  { name: 'Purple', value: '#af52de' },
  { name: 'Pink', value: '#ff2d55' },
  { name: 'Orange', value: '#ff9500' },
  { name: 'Green', value: '#34c759' },
  { name: 'Graphite', value: '#8e8e93' },
];

export default function ThemeAccentPicker() {
  return (
    <ColorPicker defaultValue='#007aff'>
      <section
        aria-labelledby='accent-title'
        style={{
          display: 'grid',
          gap: 'var(--spacing-8)',
          width: '100%',
          maxWidth: 288,
          padding: 'var(--spacing-8)',
          border: '1px solid var(--separator-opaque)',
          borderRadius: 'var(--radius-4)',
          background: 'var(--surface-primary)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Heading id='accent-title' as='h3' textStyle='title'>Accent color</Heading>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Buttons, links and selection</Text>
          </div>
        </div>
        <ColorSwatchPicker name='accent-preset' aria-label='Preset accents' size='sm'>
          {presets.map((preset) => (
            <ColorSwatchPickerItem key={preset.value} value={preset.value} aria-label={preset.name} />
          ))}
        </ColorSwatchPicker>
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
      </section>
    </ColorPicker>
  );
}
