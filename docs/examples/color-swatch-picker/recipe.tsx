import { useId } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, type ColorSwatchPickerProps } from '@vega-ui/react';

export interface Swatch {
  value: string
  label: string
}

interface MyColorSwatchPickerProps<Multiple extends boolean = false> extends Omit<ColorSwatchPickerProps<Multiple>, 'children' | 'name'> {
  name: string
  colors: Swatch[]
}

export function MyColorSwatchPicker<Multiple extends boolean = false>({ colors, ...props }: MyColorSwatchPickerProps<Multiple>) {
  return (
    <ColorSwatchPicker<Multiple> {...props}>
      {colors.map((color) => <ColorSwatchPickerItem key={color.value} value={color.value} aria-label={color.label} />)}
    </ColorSwatchPicker>
  );
}

const CALENDAR_COLORS: Swatch[] = [
  { value: '#ff3b30', label: 'Red' },
  { value: '#ff9500', label: 'Orange' },
  { value: '#ffcc00', label: 'Yellow' },
  { value: '#34c759', label: 'Green' },
  { value: '#007aff', label: 'Blue' },
  { value: '#af52de', label: 'Purple' },
  { value: '#a2845e', label: 'Brown' },
];

export default function Recipe() {
  const labelId = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id={labelId}>Calendar color</Label>
      <MyColorSwatchPicker aria-labelledby={labelId} name='calendarColor' size='sm' defaultValue='#34c759' colors={CALENDAR_COLORS} />
    </div>
  );
}
