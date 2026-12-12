# ColorField Patterns

## Brand Or Theme Color In Settings

When to use:

- A workspace, a profile or a theme stores one color, like a brand or an accent color.
- Users copy hex codes from design tools, and others pick by eye.

Composition notes:

- Put a `ColorArea` with a hue `ColorSlider` in the popover for any color, and a `ColorSwatchPicker` of presets for the usual ones.
- Put a `ColorSwatch` in the trigger, so the field shows the color without opening the popover.
- Keep the value in state with `value` and `onChangeValue` when a preview follows it, and treat `''` as "no color yet".

Trade-offs:

- One compact row for typing, pasting and picking.
- The contrast of text on the chosen color stays your check: `getReadableColor` from `@vega-ui/utils` picks white or black text for it, as the preview does.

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

## Color In Validation-Heavy Forms

When to use:

- The color takes part in submit validation, like the color of a new tag.

Composition notes:

- Use native `required` on `ColorFieldInput` for presence; the field makes an incomplete color invalid itself.
- Show the message with `HelperText invalid`, linked through `aria-describedby`, and write it yourself in `onInvalid`: the browser only says to match the requested format.
- Submit the text of the input under its `name`; it is the hex once valid.

Trade-offs:

- Native constraint validation with no extra library.
- Check the color on the server too.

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

## Translucent Color

When to use:

- The color is drawn over content, like a backdrop, an overlay or a highlight.

Composition notes:

- Set `alpha` on the root and add an opacity `ColorSlider channel='alpha'` to the popover.
- Say in the hint that the last two digits are the opacity and six digits are opaque.

Trade-offs:

- One value for the color and its opacity, as CSS reads it.
- Eight-digit hex is less familiar than six; the slider helps.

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

## Opacity In Percent

When to use:

- Users set the opacity of a translucent color as a number, like an overlay at 40%.
- The opacity is the number people talk about, while the color stays a hex.

Composition notes:

- Keep the color in state with `value` and `onChangeValue` on a `ColorField alpha`.
- Put a `NumberField` with `min={0}` and `max={100}` next to it, named with `aria-label`, and show `%` after its input.
- Derive the percent with `parseColor` from `@vega-ui/utils`: `Math.round(color.alpha * 100)`. `parseColor` returns `undefined` for `''` or an incomplete color, so disable the number field until the color is whole.
- Write the percent back with `formatColor({ ...color, alpha: percent / 100 }, { alpha: true })`.
- Fields for red, green, blue or alpha are built the same way with `parseColor` and `formatColor`. Hue, saturation and brightness fields that keep the hue through gray are not offered: they are a need of design tools.

Trade-offs:

- An exact, typed opacity without a component of its own.
- The conversion lives in your code; the `ColorArea` and `ColorSlider` inputs stay native ranges, accurate to one step from the keyboard.

<!-- example: color-field/opacity-in-percent.tsx -->
```tsx
import { useState } from 'react';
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
  Label,
  NumberField,
  NumberFieldInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { formatColor, parseColor } from '@vega-ui/utils';

export default function OpacityInPercent() {
  const [overlay, setOverlay] = useState('#00000066');
  const color = parseColor(overlay);
  const percent = color ? Math.round(color.alpha * 100) : NaN;

  const onChangePercent = (next: number) => {
    if (!color || Number.isNaN(next)) return;

    setOverlay(formatColor({ ...color, alpha: next / 100 }, { alpha: true }));
  };

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 280 }}>
      <div
        style={{
          position: 'relative',
          display: 'grid',
          alignContent: 'end',
          blockSize: 120,
          padding: 'var(--spacing-6)',
          borderRadius: 'var(--radius-4)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #fbbf24, #f472b6 45%, #60a5fa)',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: overlay === '' ? 'transparent' : overlay }} />
        <Text textStyle='title' style={{ position: 'relative', color: '#ffffff' }}>Summer collection</Text>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='overlay-color'>Image overlay</Label>
        <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
          <ColorField alpha value={overlay} onChangeValue={setOverlay} style={{ flex: 1, minWidth: 0 }}>
            <Popover placement='bottom-start'>
              <PopoverTrigger asChild>
                <ColorFieldTrigger square aria-label='Choose overlay color'>
                  <ColorSwatch size='xs' />
                </ColorFieldTrigger>
              </PopoverTrigger>
              <PopoverContent role='dialog' aria-label='Choose overlay color'>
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
            <ColorFieldInput id='overlay-color' placeholder='#rrggbbaa' />
          </ColorField>
          <NumberField
            min={0}
            max={100}
            maximumFractionDigits={0}
            value={percent}
            onChangeValue={onChangePercent}
            disabled={!color}
            style={{ flexShrink: 0, width: 96 }}
          >
            <NumberFieldInput aria-label='Overlay opacity' style={{ textAlign: 'end', paddingInlineEnd: 'var(--spacing-1)' }} />
            <Text textStyle='body' aria-hidden style={{ flexShrink: 0, paddingInlineEnd: 'var(--spacing-12)', color: 'var(--label-secondary)' }}>%</Text>
          </NumberField>
        </div>
      </div>
    </div>
  );
}
```
<!-- /example -->
