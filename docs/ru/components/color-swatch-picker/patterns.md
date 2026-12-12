# ColorSwatchPicker: паттерны

## Акцентный цвет или цвет темы

Когда использовать:

- Пользователи настраивают аватар, рабочее пространство или приложение одним цветом из палитры, безопасной для бренда.
- Цвет применяется сразу, как предпросмотр.

Заметки по композиции:

- Храните цвет в состоянии через `value` и `onChangeValue` и применяйте его к предпросмотру.
- Дайте пикеру `name` и видимый `Label`, связанный через `aria-labelledby`; назовите каждый образец его цветом.
- Ставьте **Reset** рядом с подписью — маленькую кнопку ghost, которая возвращает `value`.

Компромиссы:

- Любой выбор остаётся в стиле бренда и работает в светлой и тёмной темах.
- Пользователи не могут выбрать цвет вне палитры; добавьте `ColorPicker`, если это нужно.

<!-- example: color-swatch-picker/avatar-accent-preview.tsx -->
```tsx
import { useId, useState } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const DEFAULT_ACCENT = '#5856d6';

const ACCENTS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#30b0c7', 'Teal'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
  ['#ff2d55', 'Pink'],
  ['#8e8e93', 'Graphite'],
] as const;

export default function AvatarAccentPreview() {
  const labelId = useId();
  const [accent, setAccent] = useState(DEFAULT_ACCENT);
  const name = ACCENTS.find(([color]) => color === accent)?.[1];

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 340 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
        <div
          aria-hidden
          style={{
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            width: 'var(--spacing-24)',
            height: 'var(--spacing-24)',
            borderRadius: '50%',
            background: accent,
            color: '#ffffff',
            fontWeight: 600,
            transition: 'background-color var(--transition-state-delay) ease-in-out',
          }}
        >
          MH
        </div>
        <div style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
          <Text textStyle='title-sm'>Mira Holt</Text>
          <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Product designer</Text>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-4)' }}>
          <Label id={labelId}>Accent color</Label>
          <Button size='sm' variant='secondary' appearance='ghost' disabled={accent === DEFAULT_ACCENT} onClick={() => setAccent(DEFAULT_ACCENT)}>Reset</Button>
        </div>
        <ColorSwatchPicker aria-labelledby={labelId} name='accent' size='sm' value={accent} onChangeValue={setAccent}>
          {ACCENTS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
        </ColorSwatchPicker>
      </div>
      <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
        {name} · <code>{accent}</code>
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Пресеты в пикере цвета

Когда использовать:

- Полный пикер цвета всё равно должен предлагать фирменные или недавние цвета в одно касание.

Заметки по композиции:

- Положите `ColorSwatchPicker` внутрь `ColorPicker`; своё `value` ему не нужно: отмечен образец текущего цвета, а выбор задаёт цвет пикера.
- Держите пресеты в формате пикера: непрозрачные цвета в пикере без `alpha`, иначе полупрозрачный образец задаёт непрозрачный цвет и не остаётся отмеченным.
- Вычисляйте «Свой цвет» в своём коде, когда ни один пресет не совпадает с цветом.

Компромиссы:

- Один цвет и один `onChangeValue` на весь пикер.
- Пикер с `multiple` не связан с `ColorPicker`.

<!-- example: color-swatch-picker/presets-of-a-color-picker.tsx -->
```tsx
import { useId, useState, type CSSProperties } from 'react';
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
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

const PRESETS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
] as const;

export default function PresetsOfAColorPicker() {
  const presetsId = useId();
  const [color, setColor] = useState('#007aff');
  const preset = PRESETS.find(([value]) => value === color)?.[1];

  return (
    <ColorPicker value={color} onChangeValue={setColor}>
      <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: 224 }}>
        <ColorArea style={{ '--color-area-size': '100%' } as CSSProperties}>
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
        <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
          <Label id={presetsId} size='sm'>Presets</Label>
          <ColorSwatchPicker aria-labelledby={presetsId} name='preset' size='sm'>
            {PRESETS.map(([value, name]) => <ColorSwatchPickerItem key={value} value={value} aria-label={name} />)}
          </ColorSwatchPicker>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='sm' />
          <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
            {preset ?? 'Custom'} · <code>{color}</code>
          </Text>
        </div>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Несколько цветов как фильтр

Когда использовать:

- Метки, теги или категории различаются цветом, и пользователи фильтруют по нескольким.

Заметки по композиции:

- Используйте `multiple`, `name` и имена образцов, которые говорят, что означает цвет, например «Баг».
- Показывайте названия отмеченных рядом с пикером текстом, чтобы выбор не держался только на цвете.
- Предложите **Clear** — кнопку ghost, которая задаёт `value` равным `[]`.

Компромиссы:

- Нативные чекбоксы: `FormData.getAll(name)` возвращает цвета.
- Нет `required` вида «хотя бы один»; проверяйте это сами.

<!-- example: color-swatch-picker/filter-by-label-colors.tsx -->
```tsx
import { FormEvent, useState, type CSSProperties } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const LABELS = [
  ['#ff3b30', 'Bug'],
  ['#ff9500', 'Needs review'],
  ['#34c759', 'Ready'],
  ['#007aff', 'Feature'],
  ['#af52de', 'Design'],
  ['#8e8e93', 'Chore'],
] as const;

const nameOf = (color: string) => LABELS.find(([value]) => value === color)?.[1];

export default function FilterByLabelColors() {
  const [checked, setChecked] = useState<string[]>(['#ff3b30', '#007aff']);
  const [result, setResult] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(data.getAll('label').map((color) => `label=${color}`).join('&'));
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--spacing-10)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='label-colors'>Labels</Label>
        <ColorSwatchPicker multiple aria-labelledby='label-colors' name='label' size='sm' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} value={checked} onChangeValue={setChecked}>
          {LABELS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
        </ColorSwatchPicker>
        <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
          {checked.length > 0 ? checked.map(nameOf).join(', ') : 'All labels'}
        </Text>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
          <Button type='button' variant='secondary' appearance='ghost' disabled={checked.length === 0} onClick={() => setChecked([])}>Clear</Button>
          <Button type='submit'>Show tasks</Button>
        </div>
        {result && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{result}</code></Text>}
      </div>
    </form>
  );
}
```
<!-- /example -->

## Предложить «без цвета»

Когда использовать:

- Цвет необязателен: у выделения, метки, обложки или календаря может быть «Нет» или «По умолчанию».

Заметки по композиции:

- Добавьте `ColorSwatchPickerItem value=''` первым в палитру и назовите его тем, что «без цвета» значит в вашем продукте, например «Без выделения» или «По умолчанию». Он нарисован перечёркнутым и с кольцом, когда отмечен.
- Его выбор сообщает `''`; считайте `''` отсутствием цвета, когда применяете значение, чтобы CSS получал отсутствие фона, а не недопустимый фон.
- Внутри `ColorPicker` он задаёт значение пикера `''`: `ColorSwatch` перечёркнут, а область и слайдеры сохраняют последний цвет для следующего выбора. Внутри `ColorField` он очищает поле.
- Пикеру одного цвета `name` нужен и с образцом «без цвета».

Компромиссы:

- «Без цвета» — ещё один образец в той же группе радиокнопок, с теми же клавишами и отправкой формы: форма отправляет пустую строку под `name`.
- `''` совпадает только с `''`: храните «без цвета» в состоянии как `''`, а не как `transparent` или `#00000000`, иначе образец не останется отмеченным.

<!-- example: color-swatch-picker/translucent-highlight-colors.tsx -->
```tsx
import { useState, type CSSProperties } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const HIGHLIGHTS = [
  ['', 'No highlight'],
  ['#ffcc0066', 'Yellow highlight'],
  ['#34c75966', 'Green highlight'],
  ['#007aff4d', 'Blue highlight'],
  ['#ff2d554d', 'Pink highlight'],
  ['#af52de4d', 'Purple highlight'],
] as const;

export default function TranslucentHighlightColors() {
  const [highlight, setHighlight] = useState<string>(HIGHLIGHTS[1][0]);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 360 }}>
      <Text textStyle='body' style={{ lineHeight: 1.6 }}>
        The quarterly review moves to <mark style={{ background: highlight, color: 'inherit', borderRadius: 'var(--radius-1)', paddingInline: 'var(--spacing-1)' }}>Thursday, 14 May</mark>, right after the design sync.
      </Text>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='highlight-color'>Highlight</Label>
        <ColorSwatchPicker aria-labelledby='highlight-color' name='highlight' size='sm' style={{ '--color-swatch-br-ratio': 0.25 } as CSSProperties} value={highlight} onChangeValue={setHighlight}>
          {HIGHLIGHTS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
        </ColorSwatchPicker>
      </div>
    </div>
  );
}
```
<!-- /example -->
