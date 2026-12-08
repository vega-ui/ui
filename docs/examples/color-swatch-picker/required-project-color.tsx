import { FormEvent, useRef, useState } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, HelperText, Label } from '@vega-ui/react';

const PROJECT_COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#30b0c7', 'Teal'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
] as const;

export default function RequiredProjectColor() {
  const [invalid, setInvalid] = useState(false);
  const [created, setCreated] = useState('');
  const firstRef = useRef<HTMLInputElement>(null);

  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    event.preventDefault();
    firstRef.current?.focus();
    setInvalid(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setCreated(`Project created with the color ${data.get('projectColor')}.`);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--spacing-12)', justifyItems: 'start', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='project-color-label'>Project color</Label>
        <ColorSwatchPicker
          aria-labelledby='project-color-label'
          aria-describedby={invalid ? 'project-color-error' : undefined}
          name='projectColor'
          required
          onChangeValue={() => setInvalid(false)}
        >
          {PROJECT_COLORS.map(([color, label], index) => (
            <ColorSwatchPickerItem
              key={color}
              ref={index === 0 ? firstRef : undefined}
              value={color}
              aria-label={label}
              aria-invalid={invalid || undefined}
              onInvalid={handleInvalid}
            />
          ))}
        </ColorSwatchPicker>
        {invalid && <HelperText id='project-color-error' invalid>Choose a color to tell this project apart on the board.</HelperText>}
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)', justifyItems: 'start' }}>
        <Button type='submit'>Create project</Button>
        {created && <HelperText aria-live='polite'>{created}</HelperText>}
      </div>
    </form>
  );
}
