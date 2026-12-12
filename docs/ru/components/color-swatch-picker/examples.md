# ColorSwatchPicker: примеры

## Базовый

### Базовый: акцентный цвет профиля

Палитра акцентных цветов с подписью, как настройка акцента в телефоне. `defaultValue` выбирает синий, `name` объединяет образцы в одну группу радиокнопок, а видимый `Label` называет группу через `aria-labelledby`; каждый образец назван своим цветом.

<!-- example: color-swatch-picker/profile-accent-color.tsx -->
```tsx
import { useId } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, HelperText, Label } from '@vega-ui/react';

const ACCENTS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#30b0c7', 'Teal'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
  ['#af52de', 'Purple'],
  ['#ff2d55', 'Pink'],
  ['#8e8e93', 'Graphite'],
] as const;

export default function ProfileAccentColor() {
  const labelId = useId();
  const hintId = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id={labelId}>Accent color</Label>
      <ColorSwatchPicker aria-labelledby={labelId} aria-describedby={hintId} name='accent' defaultValue='#007aff'>
        {ACCENTS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
      </ColorSwatchPicker>
      <HelperText id={hintId}>Used for your avatar, links and selected items.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Контролируемый/с состоянием

### Контролируемый/с состоянием: предпросмотр акцента аватара

`value` и `onChangeValue` хранят акцент в состоянии родителя, поэтому аватар перекрашивается по мере выбора, а кнопка **Reset** вне пикера возвращает его. Название выбранного цвета вычисляется из палитры.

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

### Контролируемый/с состоянием: пресеты пикера цвета

Внутри `ColorPicker` `ColorSwatchPicker` показывает и задаёт цвет пикера: выбор **Purple** двигает область и ползунок тона, а уход в цвет вне палитры снимает отметку со всех образцов. Состояние живёт в `ColorPicker`.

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

## Форма/интеграция

### Форма/интеграция: форма нового календаря

Неконтролируемый пикер в форме: образцы — нативные радиокнопки, поэтому `FormData` получает выбранный цвет под `name`, а кнопка **Reset** без кода восстанавливает `defaultValue`. <kbd>Tab</kbd> из поля названия попадает на выбранный образец.

<!-- example: color-swatch-picker/new-calendar-form.tsx -->
```tsx
import { FormEvent, useState } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, Label, Text, TextField, TextFieldInput } from '@vega-ui/react';

const CALENDAR_COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
  ['#a2845e', 'Brown'],
] as const;

export default function NewCalendarForm() {
  const [result, setResult] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(JSON.stringify(Object.fromEntries(data)));
  };

  return (
    <form onSubmit={handleSubmit} onReset={() => setResult('')} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
        <Label htmlFor='calendar-name'>Calendar name</Label>
        <TextField>
          <TextFieldInput id='calendar-name' name='name' defaultValue='Family' required />
        </TextField>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='calendar-color-label'>Color</Label>
        <ColorSwatchPicker aria-labelledby='calendar-color-label' name='color' size='sm' defaultValue='#34c759'>
          {CALENDAR_COLORS.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
        </ColorSwatchPicker>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
          <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
          <Button type='submit'>Create calendar</Button>
        </div>
        {result && <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{result}</code></Text>}
      </div>
    </form>
  );
}
```
<!-- /example -->

### Форма/интеграция: фильтр по цветам меток

С `multiple` образцы — чекбоксы: пользователи отмечают несколько цветов меток, `onChangeValue` сообщает массив, а форма отправляет каждый отмеченный цвет под одним `name`. Образцы — скруглённые квадраты через `--color-swatch-br-ratio`, чтобы читаться как метки, а не как акцентные цвета.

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

## Ошибка

### Ошибка: обязательный цвет проекта

`required` не даёт отправить форму, пока не выбран цвет. **Create project** не проходит проверку браузера, `onInvalid` переносит фокус на первый образец и показывает сообщение, а `aria-invalid` с `HelperText invalid` сообщают о нём; выбор цвета убирает ошибку.

<!-- example: color-swatch-picker/required-project-color.tsx -->
```tsx
import { FormEvent, useRef, useState } from 'react';
import { Button, ColorSwatchPicker, ColorSwatchPickerItem, HelperText, Label } from '@vega-ui/react';

const PROJECT_COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#30b0c7', 'Teal'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
] as const;

export default function RequiredProjectColor() {
  const [invalid, setInvalid] = useState(false);
  const [created, setCreated] = useState('');
  const firstRef = useRef<HTMLInputElement>(null);

  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    event.preventDefault();
    firstRef.current?.focus();
    setInvalid(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setCreated(`Project created with the color ${data.get('projectColor')}.`);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--spacing-12)', justifyItems: 'start', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='project-color-label'>Project color</Label>
        <ColorSwatchPicker
          aria-labelledby='project-color-label'
          aria-describedby={invalid ? 'project-color-error' : undefined}
          name='projectColor'
          required
          onChangeValue={() => setInvalid(false)}
        >
          {PROJECT_COLORS.map(([color, label], index) => (
            <ColorSwatchPickerItem
              key={color}
              ref={index === 0 ? firstRef : undefined}
              value={color}
              aria-label={label}
              aria-invalid={invalid || undefined}
              onInvalid={handleInvalid}
            />
          ))}
        </ColorSwatchPicker>
        {invalid && <HelperText id='project-color-error' invalid>Choose a color to tell this project apart on the board.</HelperText>}
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-6)', justifyItems: 'start' }}>
        <Button type='submit'>Create project</Button>
        {created && <HelperText aria-live='polite'>{created}</HelperText>}
      </div>
    </form>
  );
}
```
<!-- /example -->

## Отключённый

### Отключённый: уже занятые цвета

`disabled` на `ColorSwatchPickerItem` убирает один цвет из палитры: здесь цвета других календарей. Отключённые образцы приглушены, пропускаются стрелками и не отправляются, а их имена объясняют почему. `disabled` на корне отключает всю палитру.

<!-- example: color-swatch-picker/colors-already-in-use.tsx -->
```tsx
import { ColorSwatchPicker, ColorSwatchPickerItem, HelperText, Label } from '@vega-ui/react';

const CALENDARS: Record<string, string> = {
  '#ff3b30': 'Work',
  '#007aff': 'Family',
};

const COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
] as const;

export default function ColorsAlreadyInUse() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id='shared-calendar-color'>Color of “Book club”</Label>
      <ColorSwatchPicker aria-labelledby='shared-calendar-color' aria-describedby='shared-calendar-hint' name='calendarColor' size='sm' defaultValue='#34c759'>
        {COLORS.map(([color, name]) => {
          const usedBy = CALENDARS[color];

          return (
            <ColorSwatchPickerItem
              key={color}
              value={color}
              disabled={usedBy !== undefined}
              aria-label={usedBy ? `${name}, used by ${usedBy}` : name}
            />
          );
        })}
      </ColorSwatchPicker>
      <HelperText id='shared-calendar-hint'>Red and blue are taken by your Work and Family calendars.</HelperText>
    </div>
  );
}
```
<!-- /example -->

## Пограничный случай

### Пограничный случай: сохранённый цвет в другой записи

Цвет, сохранённый как `#FF9500`, всё равно отмечает образец `#ff9500`: пикер сравнивает цвета, а не текст. После выбора `onChangeValue` сообщает `value` образца как записан, здесь — в нижнем регистре.

<!-- example: color-swatch-picker/stored-color-in-another-format.tsx -->
```tsx
import { useState } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, Text } from '@vega-ui/react';

const STORED_THEME_COLOR = '#FF9500';

const THEME_COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#5856d6', 'Indigo'],
] as const;

export default function StoredColorInAnotherFormat() {
  const [themeColor, setThemeColor] = useState(STORED_THEME_COLOR);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 320 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Label id='workspace-color'>Workspace color</Label>
        <ColorSwatchPicker aria-labelledby='workspace-color' name='workspaceColor' value={themeColor} onChangeValue={setThemeColor}>
          {THEME_COLORS.map(([color, name]) => <ColorSwatchPickerItem key={color} value={color} aria-label={name} />)}
        </ColorSwatchPicker>
      </div>
      <Text textStyle='body-sm' aria-live='polite' style={{ color: 'var(--label-secondary)' }}>
        Stored: <code>{STORED_THEME_COLOR}</code> · Value: <code>{themeColor}</code>
      </Text>
    </div>
  );
}
```
<!-- /example -->

### Пограничный случай: полупрозрачные цвета выделения

Значения образцов с альфа-каналом, `#rrggbbaa`, показывают шахматную подложку сквозь цвет, поэтому пользователи видят, насколько прозрачно выделение. Образцы в виде скруглённых квадратов повторяют форму выделения. Первый образец, `value=''`, — **No highlight**: он перечёркнут, а его выбор сообщает `''` и оставляет текст без выделения.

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
