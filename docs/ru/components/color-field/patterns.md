# ColorField: паттерны

## Цвет бренда или темы в настройках

Когда использовать:

- Рабочее пространство, профиль или тема хранят один цвет, например цвет бренда или акцента.
- Одни пользователи копируют hex-коды из дизайн-инструментов, другие выбирают на глаз.

Заметки по композиции:

- Поместите в поповер `ColorArea` со `ColorSlider` тона для любого цвета и `ColorSwatchPicker` с пресетами для привычных.
- Поместите `ColorSwatch` в триггер, чтобы поле показывало цвет, не открывая поповер.
- Храните значение в состоянии через `value` и `onChangeValue`, когда за ним следует превью, и считайте `''` состоянием «цвета ещё нет».

Компромиссы:

- Одна компактная строка для ввода, вставки и выбора.
- Контраст текста на выбранном цвете проверяете вы: `getReadableColor` из `@vega-ui/utils` выбирает для него белый или чёрный текст, как в превью.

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

## Цвет в формах с насыщенной валидацией

Когда использовать:

- Цвет участвует в проверке при отправке, например цвет нового тега.

Заметки по композиции:

- Используйте нативный `required` на `ColorFieldInput` для обязательности; неполный цвет поле делает невалидным само.
- Показывайте сообщение через `HelperText invalid`, связанный через `aria-describedby`, и пишите его сами в `onInvalid`: браузер говорит только о несовпадении с требуемым форматом.
- Отправляйте текст input под его `name`; когда он валиден, это hex.

Компромиссы:

- Нативная проверка ограничений без дополнительных библиотек.
- Проверяйте цвет и на сервере.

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

## Полупрозрачный цвет

Когда использовать:

- Цвет рисуется поверх содержимого, например затемнение, оверлей или выделение.

Заметки по композиции:

- Задайте `alpha` на корне и добавьте в поповер `ColorSlider channel='alpha'` для непрозрачности.
- Скажите в подсказке, что последние две цифры — непрозрачность, а шесть цифр — непрозрачный цвет.

Компромиссы:

- Одно значение для цвета и его непрозрачности, как его читает CSS.
- Восьмизначный hex менее привычен, чем шестизначный; слайдер помогает.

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

## Прозрачность в процентах

Когда использовать:

- Пользователи задают непрозрачность полупрозрачного цвета числом, например оверлей на 40%.
- Непрозрачность — то число, о котором говорят, а цвет остаётся hex.

Заметки по композиции:

- Держите цвет в состоянии через `value` и `onChangeValue` на `ColorField alpha`.
- Поставьте рядом `NumberField` с `min={0}` и `max={100}`, назовите его через `aria-label` и покажите `%` после поля.
- Вычисляйте проценты через `parseColor` из `@vega-ui/utils`: `Math.round(color.alpha * 100)`. Для `''` и неполного цвета `parseColor` возвращает `undefined`, поэтому отключайте числовое поле, пока цвет не полный.
- Записывайте проценты обратно через `formatColor({ ...color, alpha: percent / 100 }, { alpha: true })`.
- Поля красного, зелёного, синего или альфы собираются так же через `parseColor` и `formatColor`. Поля тона, насыщенности и яркости, которые сохраняют тон через серый, не предлагаются: это потребность дизайн-инструментов.

Компромиссы:

- Точная непрозрачность, вводимая числом, без отдельного компонента.
- Перевод значения остаётся в вашем коде; поля `ColorArea` и `ColorSlider` остаются нативными полями диапазона, с клавиатуры точными до одного шага.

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
