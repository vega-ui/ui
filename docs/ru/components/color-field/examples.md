# ColorField: примеры

## Базовый

### Базовый: цвет бренда с пикером

Поле с подписью, где пользователи вводят hex или выбирают цвет в поповере: область со слайдером тона для любого цвета и ряд пресетов. `ColorSwatch` в триггере показывает цвет, а поясняющий текст подсказывает, что вводить.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: превью цвета бренда

`value` и `onChangeValue` на корне хранят цвет в состоянии родителя, и кнопка в превью следует за ним, пока пользователи вводят или выбирают цвет. Пока введённый текст не является полным цветом, значение — `''`, и превью переходит к нейтральной заливке; иначе `getReadableColor` из `@vega-ui/utils` выбирает белый или чёрный для подписи. **Reset** задаёт значение снаружи.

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

## Форма/интеграция

### Форма/интеграция: отправка hex-цвета

`ColorFieldInput` отправляет свой текст под `name`, и когда текст — полный цвет, это и есть hex: в `FormData` попадает `accent: '#14b8a6'`. `required` не пропускает пустое поле, неполный цвет поле делает невалидным само, а нативный сброс формы восстанавливает `defaultValue`.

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

## Ошибка

### Ошибка: неполный hex-цвет

Введите `3b8` и нажмите <kbd>Enter</kbd>: текст не является полным цветом, поэтому проверка браузера при отправке не проходит, `onInvalid` задаёт сообщение, а `aria-invalid` вместе с `HelperText invalid` показывают его. Пустое поле получает сообщение `required`. Если сначала уйти из input, `#3b8` развернётся в `#33bb88`, и он валиден.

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

## Отключённый

### Отключённый: цвет только для чтения

`readOnly` на корне делает input `readonly`, оставляет цвет в отправке формы и всё ещё позволяет открыть поповер, чтобы показать его; выбор его не меняет.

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

## Пограничный случай

### Пограничный случай: цвет с альфа-каналом

С `alpha` input принимает восемь цифр, последние две — непрозрачность, а `ColorSlider` непрозрачности в поповере меняет их. Шесть цифр означают непрозрачный цвет: ввод `#0f172a` сообщает `#0f172aff`.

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

### Пограничный случай: образец без пикера

Для плотного списка токенов дизайна поповер в каждой строке — это слишком: каждое поле содержит `ColorSwatch` перед input и не имеет триггера. Образец показывает введённый цвет и перечёркнут как «без цвета», пока текст неполон.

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
