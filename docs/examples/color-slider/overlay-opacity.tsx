import { useState } from 'react';
import {
  Button,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const PRESETS = [
  { label: 'Light', value: '#0f172a33' },
  { label: 'Medium', value: '#0f172a80' },
  { label: 'Dark', value: '#0f172acc' },
];

const opacityOf = (color: string) => Math.round((parseInt(color.slice(7, 9) || 'ff', 16) / 255) * 100);

export default function OverlayOpacity() {
  const [scrim, setScrim] = useState('#0f172a80');
  const opacity = opacityOf(scrim);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
      <div
        aria-hidden
        style={{
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          height: 112,
          borderRadius: 'var(--radius-4)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, var(--color-primary-300), var(--color-primary-600))',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: scrim }} />
        <div style={{ position: 'relative', padding: 'var(--spacing-4) var(--spacing-8)', borderRadius: 'var(--radius-3)', background: 'var(--background-color)' }}>
          <Text textStyle='label' style={{ fontWeight: 600 }}>Dialog</Text>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--spacing-6)' }}>
          <Label htmlFor='overlay-opacity'>Overlay opacity</Label>
          <Text textStyle='body' aria-hidden style={{ fontVariantNumeric: 'tabular-nums' }}>{opacity}%</Text>
        </div>
        <ColorSlider channel='alpha' alpha value={scrim} onChangeValue={setScrim}>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput id='overlay-opacity' aria-valuetext={`${opacity}%`} />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      </div>
      <div role='group' aria-label='Overlay presets' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        {PRESETS.map((preset) => (
          <Button key={preset.label} size='sm' variant='secondary' appearance='ghost' onClick={() => setScrim(preset.value)}>{preset.label}</Button>
        ))}
      </div>
    </div>
  );
}
