import { useId, useState, type CSSProperties } from 'react';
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
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const PRESETS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
] as const;

export default function PresetsOfAColorPicker() {
  const presetsId = useId();
  const [color, setColor] = useState('#007aff');
  const preset = PRESETS.find(([value]) => value === color)?.[1];

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ '--color-area-size': '100%' } as CSSProperties}>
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
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label id={presetsId} size='sm'>Presets</Label>
          <ColorSwatchPicker aria-labelledby={presetsId} name='preset' size='sm'>
            {PRESETS.map(([value, name]) => <ColorSwatchPickerItem key={value} value={value} aria-label={name} />)}
          </ColorSwatchPicker>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='sm' />
          <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
            {preset ?? 'Custom'} · <code>{color}</code>
          </Text>
        </div>
      </div>
    </ColorPicker>
  );
}
