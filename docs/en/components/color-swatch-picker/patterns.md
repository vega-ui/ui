# ColorSwatchPicker Patterns

## Accent Or Theme Color

When to use:

- Users personalize an avatar, a workspace or the app with one color from a brand-safe palette.
- The color applies right away, as a preview.

Composition notes:

- Keep the color in state with `value` and `onChangeValue` and apply it to the preview.
- Give the picker a `name` and a visible `Label` linked through `aria-labelledby`; name every swatch with its color.
- Put **Reset** next to the label as a small ghost button that sets `value` back.

Trade-offs:

- Every pick stays on brand and works in light and dark themes.
- Users cannot pick a color outside the palette; add a `ColorPicker` if they must.

<!-- example: color-swatch-picker/avatar-accent-preview.tsx -->
```tsx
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
```
<!-- /example -->

## Presets In A Color Picker

When to use:

- A full color picker should still offer one-tap brand colors or recently used colors.

Composition notes:

- Put the `ColorSwatchPicker` inside the `ColorPicker`; it needs no `value` of its own: the swatch of the current color is checked, and a pick sets the picker.
- Keep the presets in the format of the picker: opaque colors in a picker without `alpha`, or a translucent swatch sets an opaque color and does not stay checked.
- Derive "Custom" in your own code when no preset matches the color.

Trade-offs:

- One color and one `onChangeValue` for the whole picker.
- A `multiple` picker is not bound to the `ColorPicker`.

<!-- example: color-swatch-picker/presets-of-a-color-picker.tsx -->
```tsx
import { useId, useState, type CSSProperties } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const PRESETS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
] as const;

export default function PresetsOfAColorPicker() {
  const presetsId = useId();
  const [color, setColor] = useState('#007aff');
  const preset = PRESETS.find(([value]) => value === color)?.[1];

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ '--color-area-size': '100%' } as CSSProperties}>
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
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label id={presetsId} size='sm'>Presets</Label>
          <ColorSwatchPicker aria-labelledby={presetsId} name='preset' size='sm'>
            {PRESETS.map(([value, name]) => <ColorSwatchPickerItem key={value} value={value} aria-label={name} />)}
          </ColorSwatchPicker>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='sm' />
          <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
            {preset ?? 'Custom'} · <code>{color}</code>
          </Text>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Several Colors As A Filter

When to use:

- Labels, tags or categories are told apart by color, and users filter by several of them.

Composition notes:

- Use `multiple`, a `name`, and swatch names that say what the color stands for, like "Bug".
- Show the checked names as text next to the picker, so the selection does not rely on color alone.
- Offer **Clear** as a ghost button that sets `value` to `[]`.

Trade-offs:

- Native checkboxes: `FormData.getAll(name)` returns the colors.
- There is no "at least one" `required`; check it yourself.

<!-- example: color-swatch-picker/filter-by-label-colors.tsx -->
```tsx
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
```
<!-- /example -->

## Offer No Color

When to use:

- A color is optional: a highlight, a label, a cover or a calendar color can be "None" or "Default".

Composition notes:

- Add a `ColorSwatchPickerItem value=''` first in the palette and name it with what "no color" means in your product, like "No highlight" or "Default". It is drawn struck through, with a ring when checked.
- Picking it reports `''`; treat `''` as "no color" when you apply the value, so CSS gets no background rather than an invalid one.
- Inside a `ColorPicker` it sets the value of the picker to `''`: a `ColorSwatch` is struck through, and the area and the sliders keep the last color for the next pick. Inside a `ColorField` it clears the field.
- A single-color picker still needs `name`, also with a "no color" swatch.

Trade-offs:

- "No color" is one more swatch in the same radio group, with the same keys and form submission: a form submits an empty string under `name`.
- `''` matches only `''`: keep "no color" as `''` in your state, not as `transparent` or `#00000000`, or the swatch does not stay checked.

<!-- example: color-swatch-picker/translucent-highlight-colors.tsx -->
```tsx
import { useState, type CSSProperties } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const HIGHLIGHTS = [
  ['', 'No highlight'],
  ['#ffcc0066', 'Yellow highlight'],
  ['#34c75966', 'Green highlight'],
  ['#007aff4d', 'Blue highlight'],
  ['#ff2d554d', 'Pink highlight'],
  ['#af52de4d', 'Purple highlight'],
] as const;

export default function TranslucentHighlightColors() {
  const [highlight, setHighlight] = useState<string>(HIGHLIGHTS[1][0]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Text textStyle='body' style={{ lineHeight: 1.6 }}>
        The quarterly review moves to <mark style={{ background: highlight, color: 'inherit', borderRadius: 'var(--radius-1)', paddingInline: 'var(--spacing-1)' }}>Thursday, 14 May</mark>, right after the design sync.
      </Text>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='highlight-color'>Highlight</Label>
        <ColorSwatchPicker aria-labelledby='highlight-color' name='highlight' size='sm' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} value={highlight} onChangeValue={setHighlight}>
          {HIGHLIGHTS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
        </ColorSwatchPicker>
      </div>
    </div>
  );
}
```
<!-- /example -->
