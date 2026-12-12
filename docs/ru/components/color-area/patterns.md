# ColorArea: паттерны

## Насыщенность и яркость со слайдером тона

Когда использовать:

- Пользователи выбирают любой цвет на глаз: выделение, серию графика, акцент темы.
- Пикер стоит на странице или в поповере.

Заметки по композиции:

- Поместите область, `ColorSlider` тона и `ColorSwatch` в один `ColorPicker` и задавайте `value` и `onChangeValue` на пикере, а не на области.
- Растяните область на ширину колонки через `style={{ width: '100%' }}`; она остаётся квадратной.
- Назовите обёртку через `role='group'` и заголовок, а input — по их каналу.

Компромиссы:

- Все оттенки всех тонов в двух элементах управления.
- Для точного значения нужно поле рядом; см. [ColorField](../color-field/index.md).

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

## Оттенок фиксированного тона

Когда использовать:

- Тон задан, например цвет бренда, и пользователи только делают его светлее, темнее или приглушённее.

Заметки по композиции:

- Используйте область саму по себе с `value` и `onChangeValue`; тон остаётся тоном значения.
- Предложите именованные оттенки кнопками ghost, которые задают `value`.

Компромиссы:

- Оттенки остаются в рамках бренда без элемента управления тоном.
- У серого или белого значения нет тона, который можно сохранить; начинайте с насыщенного цвета.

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

## Выбранный цвет в форме

Когда использовать:

- Цвет сохраняется вместе с другими полями, например название и цвет метки.

Заметки по композиции:

- Сохраняйте цвет из `onChangeValue` у `ColorPicker` и отправляйте его через `<input type='hidden'>`; input области отправляют проценты.
- Восстанавливайте цвет в `onReset` формы.
- Предложите вместо этого [ColorField](../color-field/index.md), если пользователи могут вводить hex.

Компромиссы:

- Отправляется hex, который ожидает сервер.
- Синхронизация скрытого input — ваша задача.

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
