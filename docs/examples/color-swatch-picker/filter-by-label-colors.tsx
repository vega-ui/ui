import { FormEvent, useState, type CSSProperties } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const LABELS = [
  ['#ff3b30', 'Bug'],
  ['#ff9500', 'Needs review'],
  ['#34c759', 'Ready'],
  ['#007aff', 'Feature'],
  ['#af52de', 'Design'],
  ['#8e8e93', 'Chore'],
] as const;

const nameOf = (color: string) => LABELS.find(([value]) => value === color)?.[1];

export default function FilterByLabelColors() {
  const [checked, setChecked] = useState<string[]>(['#ff3b30', '#007aff']);
  const [result, setResult] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(data.getAll('label').map((color) => `label=${color}`).join('&'));
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='label-colors'>Labels</Label>
        <ColorSwatchPicker multiple aria-labelledby='label-colors' name='label' size='sm' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} value={checked} onChangeValue={setChecked}>
          {LABELS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
        </ColorSwatchPicker>
        <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
          {checked.length > 0 ? checked.map(nameOf).join(', ') : 'All labels'}
        </Text>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
          <Button type='button' variant='secondary' appearance='ghost' disabled={checked.length === 0} onClick={() => setChecked([])}>Clear</Button>
          <Button type='submit'>Show tasks</Button>
        </div>
        {result && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{result}</code></Text>}
      </div>
    </form>
  );
}
