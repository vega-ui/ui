import { useId } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, HelperText, Label } from '@vega-ui/react';

const ACCENTS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#30b0c7', 'Teal'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
  ['#ff2d55', 'Pink'],
  ['#8e8e93', 'Graphite'],
] as const;

export default function ProfileAccentColor() {
  const labelId = useId();
  const hintId = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id={labelId}>Accent color</Label>
      <ColorSwatchPicker aria-labelledby={labelId} aria-describedby={hintId} name='accent' defaultValue='#007aff'>
        {ACCENTS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
      </ColorSwatchPicker>
      <HelperText id={hintId}>Used for your avatar, links and selected items.</HelperText>
    </div>
  );
}
