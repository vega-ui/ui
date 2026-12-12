import { CSSProperties } from 'react';
import {
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const squareSwatch = { '--color-swatch-br-ratio': 0.25 } as CSSProperties;

export default function HueAndOpacityOfAHighlight() {
  return (
    <ColorPicker defaultValue='#ffcc0080' alpha>
      <div style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 320 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch style={squareSwatch} size='lg' />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Text style={{ fontWeight: 600 }}>Highlight</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Marks search matches in documents.</Text>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-hue'>Hue</Label>
          <ColorSlider channel='hue'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-opacity'>Opacity</Label>
          <ColorSlider channel='alpha'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-opacity' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
      </div>
    </ColorPicker>
  );
}
