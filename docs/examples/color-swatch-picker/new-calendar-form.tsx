import { FormEvent, useState } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Label, Text, TextField, TextFieldInput } from '@vega-ui/react';

const CALENDAR_COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
  ['#a2845e', 'Brown'],
] as const;

export default function NewCalendarForm() {
  const [result, setResult] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(JSON.stringify(Object.fromEntries(data)));
  };

  return (
    <form onSubmit={handleSubmit} onReset={() => setResult('')} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='calendar-name'>Calendar name</Label>
        <TextField>
          <TextFieldInput id='calendar-name' name='name' defaultValue='Family' required />
        </TextField>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='calendar-color-label'>Color</Label>
        <ColorSwatchPicker aria-labelledby='calendar-color-label' name='color' size='sm' defaultValue='#34c759'>
          {CALENDAR_COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
        </ColorSwatchPicker>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
          <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
          <Button type='submit'>Create calendar</Button>
        </div>
        {result && <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{result}</code></Text>}
      </div>
    </form>
  );
}
