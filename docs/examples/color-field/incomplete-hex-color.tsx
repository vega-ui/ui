import { FormEvent, useState } from 'react';
import {
  Button,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  HelperText,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@vega-ui/react';

const HINT = 'Six hex digits, like #3b82f6.';

const presets = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
];

export default function IncompleteHexColor() {
  const [error, setError] = useState('');
  const invalid = error !== '';

  const onInvalid = (event: FormEvent<HTMLInputElement>) => {
    if (event.currentTarget.validity.valueMissing) {
      setError('Enter the tag color.');
      return;
    }

    setError('Enter all six hex digits, like #3b82f6.');
  };

  return (
    <form onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='tag-color'>Tag color</Label>
        <ColorField>
          <Popover placement='bottom-start'>
            <PopoverTrigger asChild>
              <ColorFieldTrigger square aria-label='Choose tag color'>
                <ColorSwatch size='xs' />
              </ColorFieldTrigger>
            </PopoverTrigger>
            <PopoverContent role='dialog' aria-label='Choose tag color'>
              <ColorSwatchPicker name='tag-color-preset' aria-label='Tag colors' size='sm'>
                {presets.map(({ name, value }) => <ColorSwatchPickerItem key={value} value={value} aria-label={name} />)}
              </ColorSwatchPicker>
            </PopoverContent>
          </Popover>
          <ColorFieldInput
            id='tag-color'
            name='tagColor'
            required
            placeholder='#rrggbb'
            aria-invalid={invalid}
            aria-describedby='tag-color-hint'
            onInvalid={onInvalid}
            onInput={() => setError('')}
          />
        </ColorField>
        <HelperText id='tag-color-hint' invalid={invalid}>{invalid ? error : HINT}</HelperText>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='submit'>Create tag</Button>
      </div>
    </form>
  );
}
