# ColorSwatchPicker

## Профиль документа

`advanced interactive`

## Кратко

`ColorSwatchPicker` — [составной компонент](../../glossary.md#составной-компонент-compound-component) для выбора цвета из палитры образцов. Это группа нативных радиокнопок, а с `multiple` — чекбоксов, каждая нарисована своим цветом: стрелки, `name`, `required`, отправка и сброс формы работают как у нативных полей. Значения — цвета, например `#rrggbb` в нижнем регистре, как у нативного `<input type="color">`, или `''` для образца «без цвета», и значение совпадает с образцом того же цвета в любой записи. Внутри `ColorPicker` он показывает и задаёт цвет пикера.

## Импорт

```tsx
import {
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  type ColorSwatchPickerProps,
} from '@vega-ui/react';
```

## Экспортируемые типы

- `ColorSwatchPickerProps`
- `ColorSwatchPickerItemProps`

## Минимальная композиция

<!-- example: color-swatch-picker/minimal-composition.tsx -->
```tsx
import { ColorSwatchPicker, ColorSwatchPickerItem } from '@vega-ui/react';

export default function MinimalComposition() {
  return (
    <ColorSwatchPicker aria-label='Accent color' name='accent' defaultValue='#007aff'>
      <ColorSwatchPickerItem value='#ff3b30' aria-label='Red' />
      <ColorSwatchPickerItem value='#ff9500' aria-label='Orange' />
      <ColorSwatchPickerItem value='#34c759' aria-label='Green' />
      <ColorSwatchPickerItem value='#007aff' aria-label='Blue' />
      <ColorSwatchPickerItem value='#af52de' aria-label='Purple' />
    </ColorSwatchPicker>
  );
}
```
<!-- /example -->

Каждый `ColorSwatchPickerItem` — нативный `<input type="radio">` с цветом в `value`, а `name` с корня попадает на все образцы. Как и нативные радиокнопки, образцы образуют одну группу только с общим `name`, и пикер не придумывает его сам: без него могут остаться отмечены несколько образцов, а стрелки не переходят между ними. С `name` стрелки переходят между образцами, группа — одна остановка Tab, а выбор одного снимает отметку с остальных. Пикеру с `multiple` `name` нужен только для отправки цветов с формой. Назовите группу через `aria-label` или `aria-labelledby`, а каждый образец — названием его цвета: образец показывает только цвет, и без `aria-label` скринридер ничего не произнесёт.

## Свой компонент

Минимальная композиция выше показывает части на своих местах. В приложении соберите их один раз в своём файле и импортируйте этот компонент везде. `MyColorSwatchPicker` принимает палитру массивом `colors` из значений и названий, требует `name`, чтобы образцы всегда образовывали одну группу, передаёт остальные пропсы в `ColorSwatchPicker` и сохраняет параметр типа `Multiple`, поэтому с `multiple` `value` по-прежнему типизирован как массив. См. [Рецепты компонентов](../../recipes.md).

<!-- example: color-swatch-picker/recipe.tsx -->
```tsx
import { useId } from 'react';
import { ColorSwatchPicker, ColorSwatchPickerItem, Label, type ColorSwatchPickerProps } from '@vega-ui/react';

export interface Swatch {
  value: string
  label: string
}

interface MyColorSwatchPickerProps<Multiple extends boolean = false> extends Omit<ColorSwatchPickerProps<Multiple>, 'children' | 'name'> {
  name: string
  colors: Swatch[]
}

export function MyColorSwatchPicker<Multiple extends boolean = false>({ colors, ...props }: MyColorSwatchPickerProps<Multiple>) {
  return (
    <ColorSwatchPicker<Multiple> {...props}>
      {colors.map((color) => <ColorSwatchPickerItem key={color.value} value={color.value} aria-label={color.label} />)}
    </ColorSwatchPicker>
  );
}

const CALENDAR_COLORS: Swatch[] = [
  { value: '#ff3b30', label: 'Red' },
  { value: '#ff9500', label: 'Orange' },
  { value: '#ffcc00', label: 'Yellow' },
  { value: '#34c759', label: 'Green' },
  { value: '#007aff', label: 'Blue' },
  { value: '#af52de', label: 'Purple' },
  { value: '#a2845e', label: 'Brown' },
];

export default function Recipe() {
  const labelId = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id={labelId}>Calendar color</Label>
      <MyColorSwatchPicker aria-labelledby={labelId} name='calendarColor' size='sm' defaultValue='#34c759' colors={CALENDAR_COLORS} />
    </div>
  );
}
```
<!-- /example -->

## Обязательные части

- `ColorSwatchPicker`: группа, выбранный цвет или цвета, `name`, `required`, `disabled` и размер образцов
- `ColorSwatchPickerItem`: один образец, нативная радиокнопка или чекбокс одного цвета

## Необязательные части

- Нет. Ставьте образцы в любом порядке; группа переносит их по строкам.

## Порядок композиции

1. `ColorSwatchPicker`
2. `ColorSwatchPickerItem`, по одному на цвет

## Варианты

- Один цвет — радиокнопки, или несколько цветов с `multiple` — чекбоксы
- Неконтролируемый с `defaultValue`, контролируемый с `value` и `onChangeValue` или связанный с внешним `ColorPicker`
- Круглые образцы по умолчанию или скруглённые квадраты через CSS-переменную `--color-swatch-br-ratio` на корне, см. [Стилизацию](./styling.md)
- `size`: `xs`, `sm`, `md` (по умолчанию), `lg` или `xl`
- Непрозрачные или полупрозрачные цвета образцов: сквозь полупрозрачный цвет видна шахматная подложка
- Образец «без цвета», `value=''`, нарисованный перечёркнутым: см. [Предложить «без цвета»](./patterns.md#предложить-без-цвета)

## Связанные документы

- [Анатомия](./anatomy.md)
- [Примеры](./examples.md)
- [Паттерны](./patterns.md)
- [API](./api.md)
- [Стилизация](./styling.md)
- [Доступность](./accessibility.md)
- [Сравнение](./comparison.md)
- [Решение проблем](./troubleshooting.md)

## Пограничные случаи

- `value`, `defaultValue` и значения образцов сравниваются как цвета: `'#F00'`, `'#ff0000'` и `'#ff0000ff'` совпадают с одним и тем же образцом.
- `onChangeValue` сообщает `value` образца так, как он записан, а не нормализованный цвет; внутри `ColorPicker` пикер сообщает свой цвет в своём формате.
- `value`, не совпадающий ни с одним образцом, оставляет все образцы неотмеченными; внутри `ColorPicker` так бывает всякий раз, когда в пикере цвет не из палитры.
- Полупрозрачный образец внутри `ColorPicker` без `alpha` задаёт непрозрачный цвет, поэтому образец не остаётся отмеченным.
- `value=''` — это «без цвета»: его выбор сообщает `''`. Внутри `ColorPicker` он задаёт значение пикера `''`, а остальные части сохраняют последний цвет; внутри `ColorField` он очищает поле. `''` совпадает только с `''`.
- С `multiple` пикер не связан с внешним `ColorPicker`: один цвет не может быть несколькими образцами.

## Частые ошибки

- Нет `name` у пикера одного цвета: как и нативные радиокнопки без `name`, образцы не образуют одну группу, поэтому в неконтролируемом пикере могут оказаться отмечены два образца, а каждый образец становится остановкой Tab.
- Образцы без `aria-label`: у образца нет текста.
- Группа названа только визуальным заголовком, не связанным через `aria-labelledby`.
- Ожидать `required` вместе с `multiple`: такой код не проходит проверку типов, потому что у нативных чекбоксов нет требования на группу. Проверяйте «хотя бы один цвет» в обработчике отправки.
- Ожидание, что `onChangeValue` нормализует значение в верхнем регистре или короткой записи; он сообщает `value` образца как есть.
- `value` или `defaultValue` у пикера одного цвета внутри `ColorPicker`: побеждает цвет пикера.
