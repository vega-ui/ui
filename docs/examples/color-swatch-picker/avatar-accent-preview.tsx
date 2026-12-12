import { useId, useState } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const DEFAULT_ACCENT = '#5856d6';

const ACCENTS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#30b0c7', 'Teal'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
  ['#ff2d55', 'Pink'],
  ['#8e8e93', 'Graphite'],
] as const;

export default function AvatarAccentPreview() {
  const labelId = useId();
  const [accent, setAccent] = useState(DEFAULT_ACCENT);
  const name = ACCENTS.find(([color]) => color === accent)?.[1];

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 340 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
        <div
          aria-hidden
          style={{
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            width: 'var(--spacing-24)',
            height: 'var(--spacing-24)',
            borderRadius: '50%',
            background: accent,
            color: '#ffffff',
            fontWeight: 600,
            transition: 'background-color var(--transition-state-delay) ease-in-out',
          }}
        >
          MH
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
          <Text textStyle='title-sm'>Mira Holt</Text>
          <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Product designer</Text>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
          <Label id={labelId}>Accent color</Label>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={accent === DEFAULT_ACCENT} onClick={() => setAccent(DEFAULT_ACCENT)}>Reset</Button>
        </div>
        <ColorSwatchPicker aria-labelledby={labelId} name='accent' size='sm' value={accent} onChangeValue={setAccent}>
          {ACCENTS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
        </ColorSwatchPicker>
      </div>
      <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
        {name} · <code>{accent}</code>
      </Text>
    </div>
  );
}
