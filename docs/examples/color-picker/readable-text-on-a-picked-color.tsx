import { useState } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Text,
} from '@vega-ui/react';
import { formatColor, getReadableColor, parseColor } from '@vega-ui/utils';

const presets = [
  { name: 'Yellow', value: '#ffd60a' },
  { name: 'Mint', value: '#63e6be' },
  { name: 'Coral', value: '#ff6b6b' },
  { name: 'Indigo', value: '#4c6ef5' },
  { name: 'Navy', value: '#1e3a8a' },
];

const readableOn = (color: string) => {
  const background = parseColor(color);
  if (!background) return 'var(--label-primary)';

  return formatColor(getReadableColor(background));
};

export default function ReadableTextOnAPickedColor() {
  const [color, setColor] = useState('#ffd60a');

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 224 }}>
        <div
          style={{
            justifySelf: 'start',
            padding: 'var(--spacing-1) var(--spacing-4)',
            borderRadius: 'var(--radius-2)',
            background: color,
            color: readableOn(color),
          }}
        >
          <Text textStyle='label' style={{ fontWeight: 600, color: 'inherit' }}>Design review</Text>
        </div>
        <ColorSwatchPicker name='label-color' aria-label='Label color' size='sm'>
          {presets.map((preset) => (
            <ColorSwatchPickerItem key={preset.value} value={preset.value} aria-label={preset.name} />
          ))}
        </ColorSwatchPicker>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
      </div>
    </ColorPicker>
  );
}
