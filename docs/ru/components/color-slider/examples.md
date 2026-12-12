# ColorSlider: примеры

## Базовый

### Базовый: тон и прозрачность цвета выделения

Два слайдера в одном `ColorPicker` меняют тон и прозрачность одного цвета, а `ColorSwatch` его показывает. `alpha` на пикере даёт цвету альфа-канал; `defaultValue` начинает с полупрозрачного жёлтого.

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

## Контролируемый/с состоянием

### Контролируемый/с состоянием: прозрачность оверлея

Отдельный слайдер альфы хранит цвет затемнения диалога в состоянии родителя через `value` и `onChangeValue`. Превью закрашивается цветом как есть, подпись показывает прозрачность, вычисленную из него, а кнопки пресетов задают значение снаружи. `aria-valuetext` озвучивает прозрачность в процентах.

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

## Форма/интеграция

### Форма/интеграция: тон и прозрачность в форме

Каждый слайдер отправляет свой канал под своим `name`, поэтому `FormData` получает `hue` в градусах от `0` до `360` и `alpha` в процентах от `0` до `100`. Строка цвета приходит из `onChangeValue` у `ColorPicker` и попадает в форму через скрытый input. Слайдеры следуют за цветом, а не за формой, поэтому обработчик сброса восстанавливает цвет.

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

## Раскладка/оверлей

### Раскладка/оверлей: вертикальные слайдеры рядом с областью цвета

`orientation='vertical'` разворачивает дорожку снизу вверх. Flex-строка растягивает оба слайдера на высоту `ColorArea`, поэтому три части выстраиваются без фиксированной высоты.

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

## Отключённый

### Отключённый: заблокированный тон бренда

`disabled` на корне отключает нативный input: бегунок выходит из порядка табуляции, не реагирует на указатель и не отправляется. Вспомогательный текст объясняет почему и кто может это изменить.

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

## Пограничный случай

### Пограничный случай: тон широкого охвата в Display P3

С `colorSpace='display-p3'` значение — строка `color(display-p3 r g b)`, а слайдер тона работает и рисует свой градиент в Display P3, охват которого шире sRGB. На дисплее без него браузер показывает ближайший доступный цвет.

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
