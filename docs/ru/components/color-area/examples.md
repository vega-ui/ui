# ColorArea: примеры

## Базовый

### Базовый: область со слайдером тона

Обычный пикер: `ColorPicker` разделяет один цвет между областью, `ColorSlider` тона и `ColorSwatch`. Слайдер меняет тон, который показывает квадрат, область — насыщенность и яркость, а образец показывает результат. Обёртка — `role='group'` с именем из заголовка, поэтому три слайдера читаются как части «Highlight color».

<!-- example: color-area/area-with-a-hue-slider.tsx -->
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
  SliderThumb,
  SliderThumbInput,
  Text,
} from '@vega-ui/react';

export default function AreaWithAHueSlider() {
  return (
    <ColorPicker defaultValue='#3b82f6'>
      <div role='group' aria-labelledby='highlight-color' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='sm' />
          <Text id='highlight-color' textStyle='label' style={{ fontWeight: 600 }}>Highlight color</Text>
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
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

## Контролируемый/с состоянием

### Контролируемый/с состоянием: оттенок цвета бренда

Отдельная область с `value` и `onChangeValue` хранит цвет в состоянии родителя. Без слайдера тона тон остаётся тоном значения, поэтому область выбирает оттенок синего цвета бренда для серии графика. Кнопки задают значение снаружи, и бегунок переходит к нему.

<!-- example: color-area/shade-of-the-brand-color.tsx -->
```tsx
import { useState } from 'react';
import { Button, ColorArea, ColorAreaInput, ColorAreaThumb, ColorSwatch, Text } from '@vega-ui/react';

const shades = [
  { name: 'Soft', value: '#8db0eb' },
  { name: 'Brand', value: '#3b82f6' },
  { name: 'Deep', value: '#10469e' },
];

export default function ShadeOfTheBrandColor() {
  const [shade, setShade] = useState('#3b82f6');

  return (
    <div role='group' aria-labelledby='chart-shade' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
      <Text id='chart-shade' textStyle='label' style={{ fontWeight: 600 }}>Chart series shade</Text>
      <ColorArea value={shade} onChangeValue={setShade} style={{ width: '100%' }}>
        <ColorAreaThumb />
        <ColorAreaInput axis='x' aria-label='Saturation' />
        <ColorAreaInput axis='y' aria-label='Brightness' />
      </ColorArea>
      <div role='group' aria-label='Shade presets' style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-3)' }}>
        {shades.map(({ name, value }) => (
          <Button key={name} size='sm' variant='secondary' appearance='ghost' onClick={() => setShade(value)}>
            {name}
          </Button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
        <ColorSwatch size='xs' color={shade} />
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{shade}</code>
        </Text>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Форма/интеграция

### Форма/интеграция: отправка выбранного цвета

Input области отправляют проценты, а не цвет, поэтому форма хранит цвет из `onChangeValue` у `ColorPicker` и отправляет его через свой скрытый input: в `FormData` попадает `color: '#22c55e'`. Сброс формы не восстанавливает цвет, поэтому его возвращает `onReset`.

<!-- example: color-area/submitting-the-picked-color.tsx -->
```tsx
import { FormEvent, useState } from 'react';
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
  Label,
  SliderThumb,
  SliderThumbInput,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';

const DEFAULT_COLOR = '#22c55e';

export default function SubmittingThePickedColor() {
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
    <form onSubmit={onSubmit} onReset={onReset} style={{ display: 'grid', gap: 'var(--spacing-12)', width: '100%', maxWidth: 280 }}>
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
            <Text id='label-color' textStyle='label' style={{ fontWeight: 600 }}>Label color</Text>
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
        </div>
      </ColorPicker>
      <input type='hidden' name='color' value={color} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-4)' }}>
        <Button type='reset' variant='secondary' appearance='ghost'>Reset</Button>
        <Button type='submit'>Save label</Button>
      </div>
      {submitted && <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', overflowWrap: 'anywhere' }}>Sent: <code>{submitted}</code></Text>}
    </form>
  );
}
```
<!-- /example -->

## Отключённый

### Отключённый: область, заблокированная настройкой

`disabled` приглушает область, игнорирует указатель и отключает оба input, которые выходят из порядка Tab. Здесь область заблокирована, пока боковая панель следует цвету рабочего пространства; выключение переключателя её разблокирует.

<!-- example: color-area/disabled-area.tsx -->
```tsx
import { useState } from 'react';
import { ColorArea, ColorAreaInput, ColorAreaThumb, HelperText, Label, Switch, SwitchIndicator, SwitchInput, Text } from '@vega-ui/react';

export default function DisabledArea() {
  const [followWorkspace, setFollowWorkspace] = useState(true);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)' }}>
          <Switch>
            <SwitchInput
              id='follow-workspace'
              checked={followWorkspace}
              onChange={(event) => setFollowWorkspace(event.currentTarget.checked)}
              aria-describedby='follow-workspace-hint'
            />
            <SwitchIndicator />
          </Switch>
          <Label htmlFor='follow-workspace'>Use the workspace color</Label>
        </div>
        <HelperText id='follow-workspace-hint'>Turn it off to choose a shade of your own.</HelperText>
      </div>
      <div role='group' aria-labelledby='sidebar-shade' style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
        <Text id='sidebar-shade' textStyle='label' style={{ fontWeight: 600 }}>Sidebar shade</Text>
        <ColorArea defaultValue='#6366f1' disabled={followWorkspace} style={{ width: '100%' }}>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='Saturation' />
          <ColorAreaInput axis='y' aria-label='Brightness' />
        </ColorArea>
      </div>
    </div>
  );
}
```
<!-- /example -->

## Пограничный случай

### Пограничный случай: область справа налево

В раскладке справа налево белый край квадрата переходит вправо, а насыщенность растёт влево — и для указателя, и для стрелок: её увеличивает <kbd>←</kbd>. Яркость по-прежнему растёт вверх.

<!-- example: color-area/right-to-left-area.tsx -->
```tsx
import { ColorArea, ColorAreaInput, ColorAreaThumb, ColorPicker, ColorSwatch, Text } from '@vega-ui/react';

export default function RightToLeftArea() {
  return (
    <ColorPicker defaultValue='#0ea5e9'>
      <div dir='rtl' lang='ar' role='group' aria-labelledby='rtl-accent' style={{ display: 'grid', gap: 'var(--spacing-6)', justifyItems: 'start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <ColorSwatch size='xs' />
          <Text id='rtl-accent' textStyle='label' style={{ fontWeight: 600 }}>لون التمييز</Text>
        </div>
        <ColorArea>
          <ColorAreaThumb />
          <ColorAreaInput axis='x' aria-label='التشبع' />
          <ColorAreaInput axis='y' aria-label='السطوع' />
        </ColorArea>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->

### Пограничный случай: полупрозрачный цвет

С `alpha` на `ColorPicker` область меняет насыщенность и яркость и сохраняет альфа-канал, который меняет `ColorSlider` непрозрачности. Значение — `#rrggbbaa`: затемнение фона `#0f172a99` непрозрачно на 60%.

<!-- example: color-area/translucent-color.tsx -->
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

export default function TranslucentColor() {
  const [tint, setTint] = useState('#0f172a99');

  return (
    <ColorPicker alpha value={tint} onChangeValue={setTint}>
      <div role='group' aria-labelledby='backdrop-tint' style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%', maxWidth: 240 }}>
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            blockSize: 64,
            borderRadius: 'var(--radius-4)',
            background: `linear-gradient(${tint}, ${tint}), linear-gradient(135deg, #f97316, #8b5cf6)`,
          }}
        >
          <Text textStyle='label' style={{ fontWeight: 600, color: '#ffffff' }}>Dialog backdrop</Text>
        </div>
        <Text id='backdrop-tint' textStyle='label' style={{ fontWeight: 600 }}>Backdrop tint</Text>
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
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', fontVariantNumeric: 'tabular-nums' }}>
          Value: <code>{tint}</code>
        </Text>
      </div>
    </ColorPicker>
  );
}
```
<!-- /example -->
