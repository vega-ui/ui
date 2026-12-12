# ColorPicker: паттерны

## Настройка цвета темы или акцента

Когда использовать:

- Пользователи настраивают акцент приложения, рабочего пространства или профиля.
- Большинство выбирает пресет, а некоторым нужен любой цвет.

Заметки по композиции:

- Поставьте первым `ColorSwatchPicker` с пресетами — с `name`, чтобы стрелки переходили между ними, — а под ним область и слайдер тона для любого другого цвета.
- Показывайте текущий цвет через `ColorSwatch` рядом с заголовком настройки.

Компромиссы:

- Пресеты и свободный выбор работают с одним цветом без кода синхронизации.
- Контраст текста на акценте остаётся вашей проверкой.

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

## Редактор цвета бренда с живым превью

Когда использовать:

- Инструмент дизайна, редактор темы или конструктор писем позволяет задать точный цвет бренда.
- Цвет управляет превью, которое должно обновляться во время перетаскивания.

Заметки по композиции:

- Храните цвет в состоянии через `value` и `onChangeValue` и вычисляйте превью из него.
- Когда пользователи вставляют точный hex из брендбука, используйте [`ColorField`](../color-field/index.md) с теми же частями в поповере.
- Задавайте значение снаружи для **Reset** или импортированной палитры.

Компромиссы:

- Одно значение состояния питает превью, запрос сохранения и сброс.
- Каждый шаг перетаскивания перерисовывает превью; держите его лёгким или откладывайте тяжёлую работу.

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

## Пикер цвета за кнопкой

Когда использовать:

- Цвет — второстепенное свойство объекта, например обложки, тега или серии графика, и пикер не должен занимать место на странице.

Заметки по композиции:

- Оберните весь `Popover` в `ColorPicker`, чтобы `ColorSwatch` в триггере показывал цвет.
- Задайте `role='dialog'` у `PopoverContent` и назовите его.
- Держите содержимое компактным: область, слайдер тона и короткий ряд пресетов. Добавьте `ColorSwatchPickerItem value=''`, когда у объекта может вообще не быть цвета.

Компромиссы:

- Пикер занимает место одной кнопки.
- Цвет скрыт, пока поповер закрыт; образец в триггере — его единственное превью.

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

## Полупрозрачные цвета

Когда использовать:

- Цвет — наложение, подсветка или оттенок выделения, сквозь который видно содержимое.

Заметки по композиции:

- Задайте `alpha` на корне и добавьте `ColorSlider channel="alpha"` с названием «Непрозрачность».
- Используйте значение прямо в CSS: `#rrggbbaa` — допустимый цвет CSS.
- Показывайте цвет поверх настоящего содержимого, а не только поверх шахматки образца.

Компромиссы:

- Одно значение несёт цвет и его непрозрачность.
- Непрозрачный пресет или цвет, взятый с экрана, возвращает непрозрачность к 100%.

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

## Взять цвет с экрана

Когда использовать:

- Пользователи подбирают цвет, который видят где-то на экране: логотип, фото, другое окно.
- У большинства ваших пользователей браузеры на Chromium.

Заметки по композиции:

- Держите цвет в состоянии через `value` и `onChangeValue` и поставьте свою `Button` рядом со слайдером тона: `square`, `size='sm'`, `variant='secondary'` с `appearance='transparent'`, иконка в children и `aria-label`.
- По клику вызовите `EyeDropper` браузера: `new EyeDropper().open()` возвращает `result.sRGBHex`, который вы задаёте значением. Escape отклоняет промис; игнорируйте это.
- `EyeDropper` пока нет в библиотеке DOM у TypeScript: опишите его тип у себя.
- Определяйте поддержку через `useSyncExternalStore` с серверным снимком `false`, чтобы сервер и гидрирующийся клиент рендерили одно и то же, и отключайте кнопку там, где `'EyeDropper' in window` ложно: в Firefox и Safari.

Компромиссы:

- Одна кнопка достаёт любой цвет на экране, в том числе за пределами окна браузера.
- Взятый цвет — непрозрачный hex sRGB: с `alpha` он ставит непрозрачность 100%, а с `colorSpace="display-p3"` пикер переводит его в Display P3.
- В Firefox и Safari нет `EyeDropper`, поэтому никогда не делайте его единственным способом выбрать цвет.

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

## Читаемый текст на выбранном цвете

Когда использовать:

- Выбранный цвет становится фоном метки, тега, кнопки или обложки с текстом.

Заметки по композиции:

- Разберите значение через `parseColor` из `@vega-ui/utils` и передайте в `getReadableColor`: он возвращает кандидата с наибольшим контрастом WCAG на этом фоне — белый или чёрный, если не передать своих кандидатов.
- Отформатируйте результат через `formatColor` для CSS или проверяйте фиксированный цвет текста через `getContrastRatio` и предупреждайте ниже `4.5`.
- Вычисляйте цвет текста при рендере из того же состояния, что и фон, чтобы оба менялись вместе, пока пользователь тянет.

Компромиссы:

- Любой выбранный цвет остаётся читаемым, и пользователю не нужно учить правило.
- Белый или чёрный — самый читаемый выбор, но не всегда самый фирменный; передайте своих кандидатов, например светлый и тёмный цвета подписей, чтобы выбирать из них.
- Контраст не учитывает альфу: сначала смешайте полупрозрачный цвет с тем, что под ним.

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
