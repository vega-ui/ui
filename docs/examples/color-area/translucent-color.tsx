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

export default function TranslucentColor() {
  const [tint, setTint] = useState('#0f172a99');

  return (
    <ColorPicker alpha value={tint} onChangeValue={setTint}>
      <div role='group' aria-labelledby='backdrop-tint' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            blockSize: 64,
            borderRadius: 'var(--radius-4)',
            background: `linear-gradient(${tint}, ${tint}), linear-gradient(135deg, #f97316, #8b5cf6)`,
          }}
        >
          <Text textStyle='label' style={{ fontWeight: 600, color: '#ffffff' }}>Dialog backdrop</Text>
        </div>
        <Text id='backdrop-tint' textStyle='label' style={{ fontWeight: 600 }}>Backdrop tint</Text>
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
        <ColorSlider channel='alpha'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Opacity' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{tint}</code>
        </Text>
      </div>
    </ColorPicker>
  );
}
