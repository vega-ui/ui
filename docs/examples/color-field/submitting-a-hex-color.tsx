import { FormEvent, useState } from 'react';
import {
  Button,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  HelperText,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

export default function SubmittingAHexColor() {
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  };

  return (
    <form onSubmit={onSubmit} onReset={() => setSubmitted('')} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='workspace-accent'>Workspace accent</Label>
        <ColorField defaultValue='#14b8a6'>
          <Popover placement='bottom-start'>
            <PopoverTrigger asChild>
              <ColorFieldTrigger square aria-label='Choose workspace accent'>
                <ColorSwatch size='xs' />
              </ColorFieldTrigger>
            </PopoverTrigger>
            <PopoverContent role='dialog' aria-label='Choose workspace accent'>
              <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
                <ColorArea style={{ width: '100%' }}>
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
              </div>
            </PopoverContent>
          </Popover>
          <ColorFieldInput id='workspace-accent' name='accent' required placeholder='#rrggbb' aria-describedby='workspace-accent-hint' />
        </ColorField>
        <HelperText id='workspace-accent-hint'>Shown in the sidebar and on every primary button.</HelperText>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit'>Save</Button>
      </div>
      {submitted && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{submitted}</code></Text>}
    </form>
  );
}
