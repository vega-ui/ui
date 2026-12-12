# ColorPicker: примеры

## Базовый

### Базовый: выбор акцентного цвета темы

Настройка акцентного цвета с пресетами, областью и слайдером тона — всё на одном неконтролируемом цвете. Выбор пресета сдвигает область и слайдер; если увести их от пресета, он перестаёт быть выбранным. Образец в шапке показывает цвет.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: редактор цвета бренда

`value` и `onChangeValue` на корне держат цвет бренда в состоянии родителя. Превью вычисляет из него фон, а читаемый цвет подписи — через `getReadableColor` из `@vega-ui/utils`, а **Reset** задаёт значение снаружи.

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

## Форма/интеграция

### Форма/интеграция: отправка цвета метки

У `ColorPicker` нет своего поля, поэтому форма сохраняет цвет из `onChangeValue` и отправляет его через скрытый input: `FormData` получает `#34c759` под именем `color`. Обработчик сброса восстанавливает начальный цвет, а образец рядом с заголовком показывает редактируемый цвет.

<!-- example: color-picker/submitting-a-label-color.tsx -->
```tsx
import { FormEvent, useState } from 'react';
import {
  Button,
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

const DEFAULT_COLOR = '#34c759';

export default function SubmittingALabelColor() {
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(`${data.get('name')} · ${data.get('color')}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      onReset={() => {
        setColor(DEFAULT_COLOR);
        setSubmitted('');
      }}
      style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 288 }}
    >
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
            <Text id='label-color' textStyle='label-lg'>Label color</Text>
          </div>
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
      <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
        <Button type='submit' size='sm'>Create label</Button>
        <Button type='reset' size='sm' variant='secondary' appearance='transparent'>Reset</Button>
      </div>
      <Text textStyle='body-sm' role='status' style={{ color: 'var(--label-secondary)', minBlockSize: '1lh' }}>
        {submitted && <>Submitted: <code>{submitted}</code></>}
      </Text>
    </form>
  );
}
```
<!-- /example -->

## Раскладка/оверлей

### Раскладка/оверлей: пикер цвета в поповере

Корень оборачивает весь `Popover`, поэтому образец в триггере и части в поповере делят один цвет. Триггер — ваша ghost-кнопка `Button` с `ColorSwatch` и текстом; поповер — названный диалог с областью, слайдером тона и цветами-пресетами. Пресет **No color**, `value=''`, задаёт значение `''`: образец в триггере перечёркнут, а область и слайдер сохраняют последний цвет.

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

## Отключённый

### Отключённый: зафиксированный цвет темы

У `ColorPicker` нет своего `disabled`: `disabled` принимает каждая часть. Пока включено **Use system accent**, область и слайдер тона отключены, а образец по-прежнему показывает цвет.

<!-- example: color-picker/locked-theme-color.tsx -->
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
  ColorSwatch,
  Label,
  SliderThumb,
  SliderThumbInput,
  Switch,
  SwitchIndicator,
  SwitchInput,
} from '@vega-ui/react';

export default function LockedThemeColor() {
  const [followSystem, setFollowSystem] = useState(true);

  return (
    <ColorPicker defaultValue='#007aff'>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-8)' }}>
          <Label htmlFor='follow-system'>Use system accent</Label>
          <Switch style={{ flexShrink: 0 }}>
            <SwitchInput id='follow-system' checked={followSystem} onChange={(event) => setFollowSystem(event.currentTarget.checked)} />
            <SwitchIndicator />
          </Switch>
        </div>
        <ColorArea disabled={followSystem} style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='sm' />
          <ColorSlider channel='hue' disabled={followSystem} style={{ flex: 1 }}>
            <ColorSliderTrack />
            <SliderThumb>
              <SliderThumbInput aria-label='Hue' />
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

## Пограничный случай

### Пограничный случай: полупрозрачный цвет наложения

С `alpha` значение — `#rrggbbaa`, а `ColorSlider channel="alpha"` меняет непрозрачность. Затемнение поверх обложки берёт значение как есть: hex с альфой в нижнем регистре — допустимый цвет CSS.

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

### Пограничный случай: цвет широкой гаммы Display P3

С `colorSpace="display-p3"` каналы работают в Display P3, а значение — `color(display-p3 r g b)`, с цветами за пределами sRGB на экранах с широкой гаммой. Область и слайдер рисуют градиенты в том же пространстве.

<!-- example: color-picker/wide-gamut-display-p3-color.tsx -->
```tsx
import { useState, type CSSProperties } from 'react';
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

export default function WideGamutDisplayP3Color() {
  const [highlight, setHighlight] = useState('color(display-p3 1 0.2 0.4)');

  return (
    <ColorPicker colorSpace='display-p3' value={highlight} onChangeValue={setHighlight}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 288 }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <ColorSwatch size='lg' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} />
          <div style={{ display: 'grid', gap: 'var(--spacing-1)', minWidth: 0 }}>
            <Text textStyle='label-lg'>Highlight</Text>
            <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>
              <code>{highlight}</code>
            </Text>
          </div>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

### Пограничный случай: тон сохраняется через чёрный

У серого нет тона, а у чёрного нет насыщенности. Перетащите область к нижнему краю, в чёрный, и обратно или к левому краю, в серый, и обратно: по пути значение становится `#000000` или серым, но слайдер тона остаётся на месте, и цвет возвращается прежним.

<!-- example: color-picker/hue-kept-through-black.tsx -->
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
  ColorSwatch,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

export default function HueKeptThroughBlack() {
  const [color, setColor] = useState('#e8590c');

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='sm' />
          <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}><code>{color}</code></Text>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->
