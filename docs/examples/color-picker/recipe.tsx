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
  type ColorPickerProps,
} from '@vega-ui/react';
import { useState, type CSSProperties } from 'react';

interface MyColorPickerProps extends ColorPickerProps {
  saturationLabel: string
  brightnessLabel: string
  hueLabel: string
  alphaLabel: string
}

export function MyColorPicker({ saturationLabel, brightnessLabel, hueLabel, alphaLabel, ...props }: MyColorPickerProps) {
  return (
    <ColorPicker {...props}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label={saturationLabel} />
          <ColorAreaInput axis='y' aria-label={brightnessLabel} />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <div style={{ display: 'grid', gap: 'var(--spacing-6)', flex: 1 }}>
            <ColorSlider channel='hue'>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={hueLabel} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
            {props.alpha && (
              <ColorSlider channel='alpha'>
                <ColorSliderTrack />
                <SliderThumb>
                  <SliderThumbInput aria-label={alphaLabel} />
                  <ColorSliderThumb />
                </SliderThumb>
              </ColorSlider>
            )}
          </div>
        </div>
      </div>
    </ColorPicker>
  );
}

export default function Recipe() {
  const [color, setColor] = useState('#f59e0b66');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      <MyColorPicker
        alpha
        value={color}
        onChangeValue={setColor}
        saturationLabel='Saturation'
        brightnessLabel='Brightness'
        hueLabel='Hue'
        alphaLabel='Opacity'
      />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
        Highlight: <code>{color}</code>
      </Text>
    </div>
  );
}
