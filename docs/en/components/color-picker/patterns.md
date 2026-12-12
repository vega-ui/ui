# ColorPicker Patterns

## Theme Or Accent Color Setting

When to use:

- Users personalize the accent of an app, a workspace or a profile.
- Most users pick a preset, and some need any color.

Composition notes:

- Put a `ColorSwatchPicker` of presets first, with a `name` so the arrow keys move between them, and the area and the hue slider below it for any other color.
- Show the current color with a `ColorSwatch` next to the setting's title.

Trade-offs:

- Presets and free picking stay on one color with no syncing code.
- Contrast with text on the accent stays your check.

<!-- example: color-picker/theme-accent-picker.tsx -->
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
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Heading,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const presets = [
  { name: 'Blue', value: '#007aff' },
  { name: 'Purple', value: '#af52de' },
  { name: 'Pink', value: '#ff2d55' },
  { name: 'Orange', value: '#ff9500' },
  { name: 'Green', value: '#34c759' },
  { name: 'Graphite', value: '#8e8e93' },
];

export default function ThemeAccentPicker() {
  return (
    <ColorPicker defaultValue='#007aff'>
      <section
        aria-labelledby='accent-title'
        style={{
          display: 'grid',
          gap: 'var(--spacing-8)',
          width: '100%',
          maxWidth: 288,
          padding: 'var(--spacing-8)',
          border: '1px solid var(--separator-opaque)',
          borderRadius: 'var(--radius-4)',
          background: 'var(--surface-primary)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
            <Heading id='accent-title' as='h3' textStyle='title'>Accent color</Heading>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Buttons, links and selection</Text>
          </div>
        </div>
        <ColorSwatchPicker name='accent-preset' aria-label='Preset accents' size='sm'>
          {presets.map((preset) => (
            <ColorSwatchPickerItem key={preset.value} value={preset.value} aria-label={preset.name} />
          ))}
        </ColorSwatchPicker>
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
      </section>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Brand Color Editor With A Live Preview

When to use:

- A design tool, a theme editor or an email builder lets users set an exact brand color.
- The color drives a preview that must update while users drag.

Composition notes:

- Keep the color in state with `value` and `onChangeValue`, and derive the preview from it.
- When users paste an exact hex from a brand guide, use a [`ColorField`](../color-field/index.md) with the same parts in its popover.
- Set the value from outside for **Reset** or for an imported palette.

Trade-offs:

- One state value feeds the preview, the save request and the reset.
- Every drag step re-renders the preview; keep it cheap, or defer heavy work.

<!-- example: color-picker/brand-color-editor.tsx -->
```tsx
import { useState } from 'react';
import {
  Button,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { formatColor, getReadableColor, parseColor } from '@vega-ui/utils';

const BRAND = '#5b5bd6';

const readableOn = (color: string) => {
  const background = parseColor(color);
  if (!background) return 'inherit';

  return formatColor(getReadableColor(background));
};

export default function BrandColorEditor() {
  const [brand, setBrand] = useState(BRAND);

  return (
    <ColorPicker value={brand} onChangeValue={setBrand}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 272 }}>
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            blockSize: 72,
            borderRadius: 'var(--radius-4)',
            background: brand,
            color: readableOn(brand),
          }}
        >
          <Text textStyle='title-sm' style={{ color: 'inherit' }}>Start free trial</Text>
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
          <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
            Value: <code>{brand}</code>
          </Text>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={brand === BRAND} onClick={() => setBrand(BRAND)}>
            Reset
          </Button>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Color Picker Behind A Button

When to use:

- The color is a secondary property of an object, like a cover, a tag or a chart series, and the picker should not take space on the page.

Composition notes:

- Wrap the whole `Popover` in `ColorPicker`, so a `ColorSwatch` in the trigger shows the color.
- Set `role='dialog'` on `PopoverContent` and name it.
- Keep the content compact: an area, a hue slider and a short row of presets. Add a `ColorSwatchPickerItem value=''` when the object may have no color at all.

Trade-offs:

- The picker costs one button of space.
- The color is hidden until the popover opens; the swatch in the trigger is its only preview.

<!-- example: color-picker/color-picker-in-a-popover.tsx -->
```tsx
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
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
} from '@vega-ui/react';

const presets = [
  { name: 'No color', value: '' },
  { name: 'Sky', value: '#0ea5e9' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Emerald', value: '#10b981' },
];

export default function ColorPickerInAPopover() {
  return (
    <ColorPicker defaultValue='#6366f1'>
      <Popover placement='bottom-start'>
        <PopoverTrigger asChild>
          <Button size='sm' variant='secondary' appearance='ghost' style={{ gap: 'var(--spacing-3)' }}>
            <ColorSwatch size='xs' />
            Cover color
          </Button>
        </PopoverTrigger>
        <PopoverContent role='dialog' aria-label='Cover color'>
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
            <ColorSwatchPicker name='cover-preset' aria-label='Preset colors' size='xs'>
              {presets.map((color) => (
                <ColorSwatchPickerItem key={color.value} value={color.value} aria-label={color.name} />
              ))}
            </ColorSwatchPicker>
          </div>
        </PopoverContent>
      </Popover>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Translucent Colors

When to use:

- The color is an overlay, a highlight or a selection tint that lets the content below show through.

Composition notes:

- Set `alpha` on the root and add a `ColorSlider channel="alpha"` named "Opacity".
- Use the value directly in CSS: `#rrggbbaa` is a valid CSS color.
- Show the color over real content, not only over the checkerboard of a swatch.

Trade-offs:

- One value carries the color and its opacity.
- An opaque preset, or a color picked from the screen, sets the opacity back to 100%.

<!-- example: color-picker/translucent-overlay-color.tsx -->
```tsx
import { useState } from 'react';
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
  Text,
} from '@vega-ui/react';

const channels = [
  { channel: 'hue', label: 'Hue' },
  { channel: 'alpha', label: 'Opacity' },
] as const;

export default function TranslucentOverlayColor() {
  const [scrim, setScrim] = useState('#1e3a8a99');

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 272 }}>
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
        <div style={{ position: 'absolute', inset: 0, background: scrim }} />
        <Text textStyle='title' style={{ position: 'relative', color: '#ffffff' }}>Summer collection</Text>
      </div>
      <ColorPicker alpha value={scrim} onChangeValue={setScrim}>
        <div style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
          <ColorArea style={{ width: '100%' }}>
            <ColorAreaThumb />
            <ColorAreaInput axis='x' aria-label='Saturation' />
            <ColorAreaInput axis='y' aria-label='Brightness' />
          </ColorArea>
          {channels.map(({ channel, label }) => (
            <ColorSlider key={channel} channel={channel}>
              <ColorSliderTrack />
              <SliderThumb>
                <SliderThumbInput aria-label={label} />
                <ColorSliderThumb />
              </SliderThumb>
            </ColorSlider>
          ))}
        </div>
      </ColorPicker>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
        Scrim: <code>{scrim}</code>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Pick A Color From The Screen

When to use:

- Users match a color they see elsewhere on the screen: a logo, a photo, another window.
- The picker runs in Chromium-based browsers for most of your users.

Composition notes:

- Keep the color in state with `value` and `onChangeValue`, and put a `Button` of your own next to the hue slider: `square`, `size='sm'`, `variant='secondary'` with `appearance='transparent'`, an icon as children and an `aria-label`.
- On click, call the browser's `EyeDropper`: `new EyeDropper().open()` resolves with `result.sRGBHex`, which you set as the value. Escape rejects the promise; ignore it.
- `EyeDropper` is not in the TypeScript DOM library yet: type it locally.
- Detect it with `useSyncExternalStore` and a server snapshot of `false`, so the server and the hydrating client render the same, and disable the button where `'EyeDropper' in window` is false: Firefox and Safari.

Trade-offs:

- One button reaches any color on the screen, also outside the browser window.
- The pick is an opaque sRGB hex: with `alpha` it sets the opacity to 100%, and with `colorSpace="display-p3"` the picker converts it to Display P3.
- Firefox and Safari have no `EyeDropper`, so never make it the only way to pick a color.

<!-- example: color-picker/pick-from-the-screen.tsx -->
```tsx
import { useState, useSyncExternalStore } from 'react';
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
  Icon,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';
import { PipetteIcon } from '@vega-ui/icons';

interface EyeDropperWindow extends Window {
  EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> }
}

const subscribe = () => () => {};

const hasEyeDropper = () => 'EyeDropper' in window;

export default function PickFromTheScreen() {
  const [color, setColor] = useState('#0ea5e9');
  const supported = useSyncExternalStore(subscribe, hasEyeDropper, () => false);

  const pick = async () => {
    const { EyeDropper } = window as EyeDropperWindow;
    if (!EyeDropper) return;

    const result = await new EyeDropper().open().catch(() => undefined);
    if (result) setColor(result.sRGBHex);
  };

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='sm' />
          <ColorSlider channel='hue' style={{ flex: 1 }}>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
              <ColorSliderThumb />
            </SliderThumb>
          </ColorSlider>
          <Button
            square
            size='sm'
            variant='secondary'
            appearance='transparent'
            disabled={!supported}
            aria-label='Pick a color from the screen'
            onClick={pick}
          >
            <Icon><PipetteIcon /></Icon>
          </Button>
        </div>
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{color}</code>
        </Text>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Readable Text On A Picked Color

When to use:

- The picked color becomes the background of a label, a tag, a button or a cover with text on it.

Composition notes:

- Parse the value with `parseColor` from `@vega-ui/utils`, and pass it to `getReadableColor`: it returns the candidate with the highest WCAG contrast on it, white or black unless you pass candidates of your own.
- Format the result with `formatColor` for CSS, or check a fixed text color with `getContrastRatio` and warn below `4.5`.
- Derive the text color during render from the same state as the background, so both change together while users drag.

Trade-offs:

- Every color the user picks stays readable, with no rule for the user to learn.
- White or black is the most readable choice, not always the most on-brand one; pass your own candidates, such as your light and dark label colors, to choose among them.
- The contrast ignores the alpha: blend a translucent color with what is under it first.

<!-- example: color-picker/readable-text-on-a-picked-color.tsx -->
```tsx
import { useState } from 'react';
import {
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorPicker,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Text,
} from '@vega-ui/react';
import { formatColor, getReadableColor, parseColor } from '@vega-ui/utils';

const presets = [
  { name: 'Yellow', value: '#ffd60a' },
  { name: 'Mint', value: '#63e6be' },
  { name: 'Coral', value: '#ff6b6b' },
  { name: 'Indigo', value: '#4c6ef5' },
  { name: 'Navy', value: '#1e3a8a' },
];

const readableOn = (color: string) => {
  const background = parseColor(color);
  if (!background) return 'var(--label-primary)';

  return formatColor(getReadableColor(background));
};

export default function ReadableTextOnAPickedColor() {
  const [color, setColor] = useState('#ffd60a');

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 224 }}>
        <div
          style={{
            justifySelf: 'start',
            padding: 'var(--spacing-1) var(--spacing-4)',
            borderRadius: 'var(--radius-2)',
            background: color,
            color: readableOn(color),
          }}
        >
          <Text textStyle='label' style={{ fontWeight: 600, color: 'inherit' }}>Design review</Text>
        </div>
        <ColorSwatchPicker name='label-color' aria-label='Label color' size='sm'>
          {presets.map((preset) => (
            <ColorSwatchPickerItem key={preset.value} value={preset.value} aria-label={preset.name} />
          ))}
        </ColorSwatchPicker>
        <ColorArea style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->
