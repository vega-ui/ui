# ColorSlider Examples

## Basic

### Basic: hue and opacity of a highlight color

Two sliders in one `ColorPicker` change the hue and the opacity of the same color, and a `ColorSwatch` shows it. `alpha` on the picker gives the color its alpha channel; `defaultValue` starts it at a half-transparent yellow.

<!-- example: color-slider/hue-and-opacity-of-a-highlight.tsx -->
```tsx
import { CSSProperties } from 'react';
import {
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const squareSwatch = { '--color-swatch-br-ratio': 0.25 } as CSSProperties;

export default function HueAndOpacityOfAHighlight() {
  return (
    <ColorPicker defaultValue='#ffcc0080' alpha>
      <div style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 320 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch style={squareSwatch} size='lg' />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Text style={{ fontWeight: 600 }}>Highlight</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Marks search matches in documents.</Text>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-hue'>Hue</Label>
          <ColorSlider channel='hue'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label htmlFor='highlight-opacity'>Opacity</Label>
          <ColorSlider channel='alpha'>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput id='highlight-opacity' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: overlay opacity

A standalone alpha slider keeps the scrim color of a dialog in parent state with `value` and `onChangeValue`. The preview paints the color as it is, the label shows the opacity derived from it, and the preset buttons set the value from outside. `aria-valuetext` reads the opacity as a percentage.

<!-- example: color-slider/overlay-opacity.tsx -->
```tsx
import { useState } from 'react';
import {
  Button,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const PRESETS = [
  { label: 'Light', value: '#0f172a33' },
  { label: 'Medium', value: '#0f172a80' },
  { label: 'Dark', value: '#0f172acc' },
];

const opacityOf = (color: string) => Math.round((parseInt(color.slice(7, 9) || 'ff', 16) / 255) * 100);

export default function OverlayOpacity() {
  const [scrim, setScrim] = useState('#0f172a80');
  const opacity = opacityOf(scrim);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
      <div
        aria-hidden
        style={{
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          height: 112,
          borderRadius: 'var(--radius-4)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, var(--color-primary-300), var(--color-primary-600))',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: scrim }} />
        <div style={{ position: 'relative', padding: 'var(--spacing-4) var(--spacing-8)', borderRadius: 'var(--radius-3)', background: 'var(--background-color)' }}>
          <Text textStyle='label' style={{ fontWeight: 600 }}>Dialog</Text>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--spacing-6)' }}>
          <Label htmlFor='overlay-opacity'>Overlay opacity</Label>
          <Text textStyle='body' aria-hidden style={{ fontVariantNumeric: 'tabular-nums' }}>{opacity}%</Text>
        </div>
        <ColorSlider channel='alpha' alpha value={scrim} onChangeValue={setScrim}>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput id='overlay-opacity' aria-valuetext={`${opacity}%`} />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      </div>
      <div role='group' aria-label='Overlay presets' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        {PRESETS.map((preset) => (
          <Button key={preset.label} size='sm' variant='secondary' appearance='ghost' onClick={() => setScrim(preset.value)}>{preset.label}</Button>
        ))}
      </div>
    </div>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: hue and opacity in a form

Each slider submits its channel under its `name`, so `FormData` gets `hue` in degrees from `0` to `360` and `alpha` in percent from `0` to `100`. The color string comes from `onChangeValue` of the `ColorPicker` and goes to the form through a hidden input. The sliders follow the color, not the form, so the reset handler restores the color.

<!-- example: color-slider/hue-and-opacity-in-a-form.tsx -->
```tsx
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
```
<!-- /example -->

## Layout/Overlay

### Layout/Overlay: vertical sliders beside a color area

`orientation='vertical'` turns the track to run from the bottom up. The flex row stretches both sliders to the height of the `ColorArea`, so the three parts line up without a fixed height.

<!-- example: color-slider/vertical-sliders-beside-a-color-area.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function VerticalSlidersBesideAColorArea() {
  return (
    <ColorPicker defaultValue='#2563ebcc' alpha>
      <div style={{ display: 'flex', gap: 'var(--spacing-8)' }}>
        <ColorArea style={{ flexShrink: 0 }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <ColorSlider channel='hue' orientation='vertical' size='lg'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Hue' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
        <ColorSlider channel='alpha' orientation='vertical' size='lg'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Opacity' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Disabled

### Disabled: locked brand hue

`disabled` on the root disables the native input: the thumb leaves the tab order, ignores the pointer and is not submitted. The helper text tells users why and who can change it.

<!-- example: color-slider/locked-brand-hue.tsx -->
```tsx
import {
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  HelperText,
  Label,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

export default function LockedBrandHue() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor='brand-hue'>Brand hue</Label>
      <ColorSlider channel='hue' defaultValue='#34c759' disabled>
        <ColorSliderTrack />
        <SliderThumb>
          <SliderThumbInput id='brand-hue' aria-describedby='brand-hue-hint' />
          <ColorSliderThumb />
        </SliderThumb>
      </ColorSlider>
      <HelperText id='brand-hue-hint'>Set by your organization. Ask an admin to change it.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: wide-gamut hue in Display P3

With `colorSpace='display-p3'` the value is a `color(display-p3 r g b)` string, and the hue slider runs and paints its gradient in Display P3, a wider gamut than sRGB. On a display without it the browser shows the nearest color it can.

<!-- example: color-slider/wide-gamut-hue.tsx -->
```tsx
import { CSSProperties, useState } from 'react';
import {
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const squareSwatch = { '--color-swatch-br-ratio': 0.25 } as CSSProperties;

export default function WideGamutHue() {
  const [color, setColor] = useState('color(display-p3 1 0.4 0)');

  return (
    <ColorPicker colorSpace='display-p3' value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch style={squareSwatch} size='lg' />
          <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}><code>{color}</code></Text>
        </div>
        <ColorSlider channel='hue'>
          <ColorSliderTrack />
          <SliderThumb>
            <SliderThumbInput aria-label='Hue, Display P3' />
            <ColorSliderThumb />
          </SliderThumb>
        </ColorSlider>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->
