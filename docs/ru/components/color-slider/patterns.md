# ColorSlider: паттерны

## Прозрачность оверлея

Когда использовать:

- Затемнение, выделение или тонировка рисуется поверх другого содержимого, и пользователи выбирают, насколько оно просвечивает.

Заметки по композиции:

- Используйте `channel='alpha'` с `alpha` на слайдере или на `ColorPicker`: без него цвет непрозрачен.
- Храните цвет в состоянии через `value` и `onChangeValue` и закрашивайте им превью как есть: `#0f172a80` — корректный CSS-цвет.
- Озвучивайте прозрачность в процентах через `aria-valuetext` и предлагайте типичные уровни кнопками ghost, которые задают `value`.

Компромиссы:

- Одно значение несёт и цвет, и прозрачность, готовые для CSS.
- Прозрачность числом вычисляется в вашем коде из последних двух hex-цифр.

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

## Слайдеры каналов в пикере цвета

Когда использовать:

- Инструмент дизайна или редактор темы позволяет свободно менять цвет.
- Несколько частей — область и слайдеры — показывают один цвет.

Заметки по композиции:

- Оберните части в один `ColorPicker` и задавайте `value`, `onChangeValue`, `alpha` и `colorSpace` на нём, а не на слайдерах.
- Сочетайте `ColorArea` для насыщенности и яркости со слайдером тона и добавьте слайдер альфы, когда у цвета есть `alpha`.
- Ставьте вертикальные слайдеры рядом с областью во flex-строке, как в разделе [Раскладка/оверлей](./examples.md#раскладкаоверлей); горизонтальные — под ней.

Компромиссы:

- Все части синхронны без вашего кода.
- Полный пикер занимает место; для короткого списка разрешённых цветов быстрее `ColorSwatchPicker`.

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

## Тон и прозрачность в форме

Когда использовать:

- Оттенок, например цвет выделения в редакторе, задаётся тоном и прозрачностью, а сервер хранит каналы или hex.

Заметки по композиции:

- Дайте каждому слайдеру `name`: форма отправит каналы числами.
- Hex отправляйте через свой скрытый input из `onChangeValue`.
- Восстанавливайте цвет в `onReset`: слайдеры следуют за цветом, а не за формой.

Компромиссы:

- Нативная отправка формы без библиотеки форм.
- Поля слайдеров — нативные поля диапазона, с клавиатуры точные до одного шага; для точного числа, введённого вручную, см. [Прозрачность в процентах](../color-field/patterns.md#прозрачность-в-процентах).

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
