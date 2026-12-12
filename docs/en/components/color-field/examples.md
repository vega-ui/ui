# ColorField Examples

## Basic

### Basic: brand color with a picker

A labelled field where users type a hex or pick the color in a popover: an area with a hue slider for any color and a row of presets. The `ColorSwatch` in the trigger shows the color, and the helper text tells users what to type.

<!-- example: color-field/brand-color-with-a-picker.tsx -->
```tsx
import {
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
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  HelperText,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

const presets = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
];

export default function BrandColorWithAPicker() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='brand-color'>Brand color</Label>
      <ColorField defaultValue='#3b82f6'>
        <Popover placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Choose brand color'>
              <ColorSwatch size='xs' />
            </ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Choose brand color'>
            <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 232 }}>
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
              <ColorSwatchPicker name='brand-color-preset' aria-label='Presets' size='sm'>
                {presets.map(({ name, value }) => <ColorSwatchPickerItem key={value} value={value} aria-label={name} />)}
              </ColorSwatchPicker>
            </div>
          </PopoverContent>
        </Popover>
        <ColorFieldInput id='brand-color' placeholder='#rrggbb' aria-describedby='brand-color-hint' />
      </ColorField>
      <HelperText id='brand-color-hint'>Buttons and links use it. Type a hex like #3b82f6 or pick it.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Controlled/Stateful

### Controlled/Stateful: brand color preview

`value` and `onChangeValue` on the root keep the color in parent state, and the preview button follows it as users type or pick. While the typed text is not a whole color the value is `''`, so the preview falls back to a neutral fill; otherwise `getReadableColor` from `@vega-ui/utils` picks white or black for its label. **Reset** sets the value from outside.

<!-- example: color-field/brand-color-preview.tsx -->
```tsx
import { useState } from 'react';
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
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { formatColor, getReadableColor, parseColor } from '@vega-ui/utils';

const BRAND = '#5b5bd6';

const readableOn = (color: string) => {
  const background = parseColor(color);
  if (!background) return 'var(--label-primary)';

  return formatColor(getReadableColor(background));
};

export default function BrandColorPreview() {
  const [brand, setBrand] = useState(BRAND);
  const shown = brand === '' ? 'var(--fills-secondary)' : brand;

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='preview-brand'>Brand color</Label>
        <ColorField value={brand} onChangeValue={setBrand}>
          <Popover placement='bottom-start'>
            <PopoverTrigger asChild>
              <ColorFieldTrigger square aria-label='Choose brand color'>
                <ColorSwatch size='xs' />
              </ColorFieldTrigger>
            </PopoverTrigger>
            <PopoverContent role='dialog' aria-label='Choose brand color'>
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
          <ColorFieldInput id='preview-brand' placeholder='#rrggbb' />
        </ColorField>
      </div>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          blockSize: 64,
          borderRadius: 'var(--radius-4)',
          background: shown,
          color: readableOn(brand),
        }}
      >
        <Text textStyle='title-sm' style={{ color: 'inherit' }}>Start free trial</Text>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
        <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          {brand === '' ? 'No complete color' : <>Value: <code>{brand}</code></>}
        </Text>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={brand === BRAND} onClick={() => setBrand(BRAND)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Form/Integration

### Form/Integration: submitting a hex color

`ColorFieldInput` submits its text under `name`, and once the text is a whole color it is the hex itself: `FormData` gets `accent: '#14b8a6'`. `required` blocks an empty field, the field makes an incomplete color invalid itself, and a native form reset restores `defaultValue`.

<!-- example: color-field/submitting-a-hex-color.tsx -->
```tsx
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
```
<!-- /example -->

## Error

### Error: incomplete hex color

Type `3b8` and press <kbd>Enter</kbd>: the text is not a whole color, so the browser's submit check fails, `onInvalid` sets the message, and `aria-invalid` with `HelperText invalid` shows it. An empty field gets the `required` message instead. Leaving the input first expands `#3b8` to `#33bb88`, which is valid.

<!-- example: color-field/incomplete-hex-color.tsx -->
```tsx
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
```
<!-- /example -->

## Disabled

### Disabled: read-only color

`readOnly` on the root makes the input `readonly`, keeps the color submitted with the form, and still lets the popover open to show it; a pick does not change it.

<!-- example: color-field/read-only-color.tsx -->
```tsx
import {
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
} from '@vega-ui/react';

export default function ReadOnlyColor() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='organization-brand'>Organization brand</Label>
      <ColorField readOnly defaultValue='#e11d48'>
        <Popover placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Show organization brand'>
              <ColorSwatch size='xs' />
            </ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Organization brand'>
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
        <ColorFieldInput id='organization-brand' name='organizationBrand' aria-describedby='organization-brand-hint' />
      </ColorField>
      <HelperText id='organization-brand-hint'>Set by your organization admin. It is still submitted with the form.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Edge

### Edge: color with alpha

With `alpha`, the input takes eight digits, the last two the opacity, and an opacity `ColorSlider` in the popover changes them. Six digits are an opaque color: typing `#0f172a` reports `#0f172aff`.

<!-- example: color-field/color-with-alpha.tsx -->
```tsx
import {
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
} from '@vega-ui/react';

export default function ColorWithAlpha() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor='backdrop-color'>Backdrop color</Label>
      <ColorField alpha defaultValue='#0f172a99'>
        <Popover placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Choose backdrop color'>
              <ColorSwatch size='xs' />
            </ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Choose backdrop color'>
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
              <ColorSlider channel='alpha'>
                <ColorSliderTrack />
                <SliderThumb>
                  <SliderThumbInput aria-label='Opacity' />
                  <ColorSliderThumb />
                </SliderThumb>
              </ColorSlider>
            </div>
          </PopoverContent>
        </Popover>
        <ColorFieldInput id='backdrop-color' placeholder='#rrggbbaa' aria-describedby='backdrop-color-hint' />
      </ColorField>
      <HelperText id='backdrop-color-hint'>Eight hex digits, the last two the opacity. Six digits are opaque.</HelperText>
    </div>
  );
}
```
<!-- /example -->

### Edge: swatch without a picker

For a dense list of design tokens a popover per row is too much: each field holds a `ColorSwatch` before the input and no trigger. The swatch shows the typed color, and is struck through as no color while the text is incomplete.

<!-- example: color-field/swatch-without-a-picker.tsx -->
```tsx
import { ColorField, ColorFieldInput, ColorSwatch, Label } from '@vega-ui/react';

const tokens = [
  { id: 'token-success', name: 'Success', value: '#16a34a' },
  { id: 'token-warning', name: 'Warning', value: '#d97706' },
  { id: 'token-danger', name: 'Danger', value: '#dc2626' },
];

export default function SwatchWithoutAPicker() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', alignItems: 'center', gap: 'var(--spacing-4) var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      {tokens.map(({ id, name, value }) => (
        <div key={id} style={{ display: 'contents' }}>
          <Label htmlFor={id}>{name}</Label>
          <ColorField size='sm' defaultValue={value}>
            <ColorSwatch size='xs' style={{ marginInlineStart: 'var(--spacing-5)' }} />
            <ColorFieldInput id={id} name={id} placeholder='#rrggbb' />
          </ColorField>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->
