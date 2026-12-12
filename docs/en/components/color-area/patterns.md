# ColorArea Patterns

## Saturation And Brightness With A Hue Slider

When to use:

- Users pick any color by eye: a highlight, a chart series, a theme accent.
- The picker sits on the page or in a popover.

Composition notes:

- Put the area, a hue `ColorSlider` and a `ColorSwatch` in one `ColorPicker`, and set `value` and `onChangeValue` on the picker, not on the area.
- Stretch the area to the width of the column with `style={{ width: '100%' }}`; it stays square.
- Name the wrapper with `role='group'` and a heading, and the inputs by their channel.

Trade-offs:

- Every shade of every hue in two controls.
- An exact value needs a field next to it; see [ColorField](../color-field/index.md).

<!-- example: color-area/area-with-a-hue-slider.tsx -->
```tsx
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

export default function AreaWithAHueSlider() {
  return (
    <ColorPicker defaultValue='#3b82f6'>
      <div role='group' aria-labelledby='highlight-color' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='sm' />
          <Text id='highlight-color' textStyle='label' style={{ fontWeight: 600 }}>Highlight color</Text>
        </div>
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
    </ColorPicker>
  );
}
```
<!-- /example -->

## Shade Of A Fixed Hue

When to use:

- The hue is given, like the brand color, and users only make it lighter, darker or more muted.

Composition notes:

- Use the area on its own with `value` and `onChangeValue`; the hue stays the one of the value.
- Offer named shades as ghost buttons that set `value`.

Trade-offs:

- Shades stay on brand without a hue control.
- A gray or white value has no hue to keep; start from a saturated color.

<!-- example: color-area/shade-of-the-brand-color.tsx -->
```tsx
import { useState } from 'react';
import { Button, ColorArea, ColorAreaInput, ColorAreaThumb, ColorSwatch, Text } from '@vega-ui/react';

const shades = [
  { name: 'Soft', value: '#8db0eb' },
  { name: 'Brand', value: '#3b82f6' },
  { name: 'Deep', value: '#10469e' },
];

export default function ShadeOfTheBrandColor() {
  const [shade, setShade] = useState('#3b82f6');

  return (
    <div role='group' aria-labelledby='chart-shade' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
      <Text id='chart-shade' textStyle='label' style={{ fontWeight: 600 }}>Chart series shade</Text>
      <ColorArea value={shade} onChangeValue={setShade} style={{ width: '100%' }}>
        <ColorAreaThumb />
        <ColorAreaInput axis='x' aria-label='Saturation' />
        <ColorAreaInput axis='y' aria-label='Brightness' />
      </ColorArea>
      <div role='group' aria-label='Shade presets' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        {shades.map(({ name, value }) => (
          <Button key={name} size='sm' variant='secondary' appearance='ghost' onClick={() => setShade(value)}>
            {name}
          </Button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <ColorSwatch size='xs' color={shade} />
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{shade}</code>
        </Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Picked Color In A Form

When to use:

- The color is saved with other fields, like the name and the color of a label.

Composition notes:

- Keep the color from `onChangeValue` of the `ColorPicker` and submit it with `<input type='hidden'>`; the area inputs submit percents.
- Restore the color in `onReset` of the form.
- Offer a [ColorField](../color-field/index.md) instead when users may type the hex.

Trade-offs:

- The submitted value is the hex the server expects.
- The hidden input is yours to keep in sync.

<!-- example: color-area/submitting-the-picked-color.tsx -->
```tsx
import { FormEvent, useState } from 'react';
import {
  Button,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';

const DEFAULT_COLOR = '#22c55e';

export default function SubmittingThePickedColor() {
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
    <form onSubmit={onSubmit} onReset={onReset} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='label-name'>Label name</Label>
        <TextField>
          <TextFieldInput id='label-name' name='name' defaultValue='Ready for review' required />
        </TextField>
      </div>
      <ColorPicker value={color} onChangeValue={setColor}>
        <div role='group' aria-labelledby='label-color' style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
            <ColorSwatch size='xs' />
            <Text id='label-color' textStyle='label' style={{ fontWeight: 600 }}>Label color</Text>
          </div>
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
      </ColorPicker>
      <input type='hidden' name='color' value={color} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit'>Save label</Button>
      </div>
      {submitted && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{submitted}</code></Text>}
    </form>
  );
}
```
<!-- /example -->
