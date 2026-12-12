import { useState, type CSSProperties } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

export default function WideGamutDisplayP3Color() {
  const [highlight, setHighlight] = useState('color(display-p3 1 0.2 0.4)');

  return (
    <ColorPicker colorSpace='display-p3' value={highlight} onChangeValue={setHighlight}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 288 }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)', minWidth: 0 }}>
            <Text textStyle='label-lg'>Highlight</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>
              <code>{highlight}</code>
            </Text>
          </div>
        </div>
      </div>
    </ColorPicker>
  );
}
