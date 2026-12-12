# ColorSlider Patterns

## Opacity Of An Overlay

When to use:

- A scrim, a highlight or a tint is drawn over other content, and users pick how much shows through.

Composition notes:

- Use `channel='alpha'` with `alpha` on the slider or on the `ColorPicker`: without it the color is opaque.
- Keep the color in state with `value` and `onChangeValue`, and paint the preview with it as is: `#0f172a80` is a valid CSS color.
- Read the opacity as a percentage with `aria-valuetext`, and offer common levels as ghost buttons that set `value`.

Trade-offs:

- One value carries the color and its opacity, ready for CSS.
- The opacity as a number is derived in your code, from the last two hex digits.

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

## Channel Sliders Of A Color Picker

When to use:

- A design tool or a theme editor lets users edit a color freely.
- Several parts, an area and sliders, show the same color.

Composition notes:

- Wrap the parts in one `ColorPicker` and put `value`, `onChangeValue`, `alpha` and `colorSpace` there, not on the sliders.
- Pair a `ColorArea` for saturation and brightness with a hue slider, and add an alpha slider when the color has `alpha`.
- Stand vertical sliders next to the area in a flex row, as in [Layout/Overlay](./examples.md#layoutoverlay); horizontal ones go under it.

Trade-offs:

- Every part stays in sync with no code of yours.
- A full picker takes room; for a short list of allowed colors a `ColorSwatchPicker` is faster.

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

## Hue And Opacity In A Form

When to use:

- A tint, like the selection color of an editor, is set by its hue and opacity, and the server keeps the channels or the hex.

Composition notes:

- Give each slider a `name`: the form submits the channels as numbers.
- Submit the hex through a hidden input of your own, from `onChangeValue`.
- Restore the color in `onReset`: the sliders follow the color, not the form.

Trade-offs:

- Native form submission without a form library.
- The slider inputs are native ranges, accurate to one step from the keyboard; for an exact number typed in, see [Opacity In Percent](../color-field/patterns.md#opacity-in-percent).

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
