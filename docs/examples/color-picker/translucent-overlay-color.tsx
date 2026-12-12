import { useState } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const channels = [
  { channel: 'hue', label: 'Hue' },
  { channel: 'alpha', label: 'Opacity' },
] as const;

export default function TranslucentOverlayColor() {
  const [scrim, setScrim] = useState('#1e3a8a99');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 272 }}>
      <div
        style={{
          position: 'relative',
          display: 'grid',
          alignContent: 'end',
          blockSize: 120,
          padding: 'var(--spacing-6)',
          borderRadius: 'var(--radius-4)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #fbbf24, #f472b6 45%, #60a5fa)',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: scrim }} />
        <Text textStyle='title' style={{ position: 'relative', color: '#ffffff' }}>Summer collection</Text>
      </div>
      <ColorPicker alpha value={scrim} onChangeValue={setScrim}>
        <div style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
          <ColorArea style={{ width: '100%' }}>
            <ColorAreaThumb />
            <ColorAreaInput axis='x' aria-label='Saturation' />
            <ColorAreaInput axis='y' aria-label='Brightness' />
          </ColorArea>
          {channels.map(({ channel, label }) => (
            <ColorSlider key={channel} channel={channel}>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={label} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          ))}
        </div>
      </ColorPicker>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
        Scrim: <code>{scrim}</code>
      </Text>
    </div>
  );
}
