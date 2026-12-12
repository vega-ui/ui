import { CSSProperties, FormEvent, useState } from 'react';
import {
  Button,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Fieldset,
  FieldsetLegend,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const squareSwatch = { '--color-swatch-br-ratio': 0.25 } as CSSProperties;

const DEFAULT_COLOR = '#3b82f64d';

const CHANNELS = [
  { channel: 'hue', label: 'Hue' },
  { channel: 'alpha', label: 'Opacity' },
] as const;

export default function HueAndOpacityInAForm() {
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data)));
  };

  const onReset = () => {
    setColor(DEFAULT_COLOR);
    setSubmitted('');
  };

  return (
    <form onSubmit={onSubmit} onReset={onReset} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 320 }}>
      <Fieldset>
        <FieldsetLegend style={{ marginBlockEnd: 'var(--spacing-8)' }}>Selection color</FieldsetLegend>
        <ColorPicker value={color} onChangeValue={setColor} alpha>
          <div style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
              <ColorSwatch style={squareSwatch} size='lg' />
              <Text><code>{color}</code></Text>
            </div>
            {CHANNELS.map(({ channel, label }) => (
              <div key={channel} style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
                <Label htmlFor={`selection-${channel}`}>{label}</Label>
                <ColorSlider channel={channel} name={channel}>
                  <ColorSliderTrack />
                  <SliderThumb>
                    <SliderThumbInput id={`selection-${channel}`} />
                    <ColorSliderThumb />
                  </SliderThumb>
                </ColorSlider>
              </div>
            ))}
          </div>
        </ColorPicker>
      </Fieldset>
      <input type='hidden' name='color' value={color} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit'>Save</Button>
      </div>
      {submitted && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{submitted}</code></Text>}
    </form>
  );
}
