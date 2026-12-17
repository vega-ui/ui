# Select: стилизация

## Обзор

Этот файл описывает контракт стилизации `Select` и его дочерних частей через CSS-переменные.

## Публичные CSS-переменные

Эти переменные напрямую используются текущей реализацией и являются самыми реалистичными точками переопределения для стилизации на уровне продукта.

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--select-size` | корень, combobox, listbox | Общая база высоты и радиуса компонента |
| `--select-br-ratio` | корень, combobox, listbox | Общий коэффициент радиуса скругления |
| `--select-combobox-br-ratio` | `SelectCombobox` | Переопределение коэффициента радиуса для триггера |
| `--select-combobox-gap` | `SelectCombobox` | Отступ между значением и иконкой, по умолчанию зависит от размера |
| `--select-font-size`, `--select-line-height` | корень, combobox | Шрифт триггера; их задаёт `size` на корне |
| `--select-icon-size` | корень, `SelectIcon` | Размер иконки без собственного `size`; его задаёт `size` на корне |
| `--option-size`, `--option-font-size`, `--option-line-height` | корень, `SelectOption` | Высота и размер текста вариантов; их задаёт `size` на корне |
| `--select-combobox-background-color`, `--select-combobox-background-color-hover` | корень, combobox | Заливка триггера и она же при наведении; их задаёт `variant` на корне |
| `--select-listbox-position-area` | корень, listbox | Где открывается список; его задаёт `variant` на корне |
| `--select-listbox-br-ratio` | `SelectListbox` | Переопределение коэффициента радиуса для панели |
| `--select-value-color` | `SelectValue` | Цвет текста выбранного значения |
| `--select-placeholder-color` | `SelectValue` | Цвет текста плейсхолдера |
| `--select-icon-color` | `SelectIcon` | Цвет иконки триггера |
| `--select-outline-color` | `SelectCombobox` | Цвет обводки триггера, `--color-error`, пока выбор невалиден |

## Переменные уровня частей

Стилизация `Select` распределена так:

- переменные размера корня в `Select`
- переменные триггера в `SelectCombobox`
- переменные цвета значения и плейсхолдера в `SelectValue`
- переменные цвета иконки в `SelectIcon`
- переменные поверхности панели в `SelectListbox`

### Корень

Определены в `packages/ui/src/Select/style.module.css`:

- `--select-size`
- `--select-br-ratio`

`size` и `variant` ставят корню `data-size` и `data-variant`, а части наследуют их через пользовательские свойства. У `size` нет значения по умолчанию: без него у корня нет `data-size`, он берёт `--select-*` и `--option-*` у поля вокруг, например `PhoneField`, а вне поля действуют значения `md`. Явный `size` всегда важнее поля.

Поведение по умолчанию:

- `sm` сопоставляет `--select-size` и `--option-size` с `var(--control-sm-size)`, шрифт с токенами `--control-sm-*`, а `--select-icon-size` с 14px
- `md` сопоставляет `--select-size` и `--option-size` с `var(--control-md-size)`, шрифт с токенами `--control-md-*`, а `--select-icon-size` с 16px
- `lg` сопоставляет `--select-size` и `--option-size` с `var(--control-lg-size)`, шрифт с токенами `--control-lg-*`, а `--select-icon-size` с 18px
- `field` задаёт заливку триггера `--fills-tertiary`, при наведении `--fills-tertiary-strong`
- `inline` оставляет триггер прозрачным и открывает список по центру под ним

### Combobox

`SelectCombobox` использует:

- `--select-combobox-br-ratio`
- `--select-combobox-gap`
- `--select-icon-color`
- `--select-placeholder-color`
- `--select-value-color`

Поведение состояний в исходниках:

- заливка и она же при наведении берутся из `--select-combobox-background-color` и `--select-combobox-background-color-hover`
- состояния фокуса и открытия используют `--color-primary-500`
- отключённое состояние сохраняет цвета иконки, плейсхолдера и значения, приглушает комбобокс через `opacity: var(--disabled-opacity)` и отключает заливку при наведении

### Значение

`SelectValue` вычисляет:

- `--select-value-color` с запасным вариантом `var(--text-color)`
- `--select-placeholder-color` с запасным вариантом `var(--label-tertiary)`

Благодаря этому стили значения и плейсхолдера можно безопасно переопределять, не переписывая весь дочерний компонент.

### Иконка

`SelectIcon` определяет:

- `--select-icon-color`

Иконка поворачивается в открытом состоянии и наследует цвет из этой переменной.

### Listbox

`SelectListbox` использует:

- `--select-listbox-br-ratio`
- общие `--select-size` и `--select-br-ratio`

У него `padding: var(--spacing-3)` и `gap: var(--spacing-2)`, поэтому вариант под указателем не сливается с выбранным. Его скругление — скругление вариантов плюс этот отступ, `--select-size`, умноженное на коэффициент, плюс `--spacing-3`, поэтому его углы повторяют их углы.

Также он зависит от глобальных токенов поверхности. Список стеклянный: `--surface-floating-base`, сохранённый на `--surface-floating-veil`, поверх содержимого под ним, размытого через `--surface-floating-backdrop`; смотрите [плавающие поверхности](../../styling/themes.md#плавающие-поверхности):

- `--surface-floating-base`
- `--surface-shadow`
- `--surface-floating-veil`
- `--surface-floating-backdrop`

## Взаимодействие состояний и вариантов

`data-size` и `data-variant` есть только у корня. Части следуют им через пользовательские свойства, которые задаёт корень, поэтому свойство, переопределённое на корне или на части, меняет вид размера или варианта без селектора по атрибуту.

Невалидное состояние задаёт на корне `--select-outline-color` значение `--color-error`, пока у `SelectCombobox` есть `aria-invalid='true'` или `SelectHiddenSelect` подходит под `:user-invalid`, например у `required` выбора, оставшегося пустым после попытки отправки. Сам компонент `aria-invalid` не ставит.

## Примеры

### Переопределение размера корня

`--select-size` и `--select-br-ratio` на корне меняют высоту триггера и скругление триггера и списка.

<!-- example: select/root-size-override.tsx -->
```tsx
import type { CSSProperties } from 'react';
import {
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export default function RootSizeOverride() {
  return (
    <Select
      defaultValue='newest'
      style={{ '--select-size': '44px', '--select-br-ratio': 0.5, width: 200 } as CSSProperties}
    >
      <SelectCombobox aria-label='Sort orders by'>
        <SelectValue />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>
        <SelectOption value='newest'>Newest first</SelectOption>
        <SelectOption value='oldest'>Oldest first</SelectOption>
        <SelectOption value='total'>Highest total</SelectOption>
      </SelectListbox>
    </Select>
  );
}
```
<!-- /example -->

### Переопределение цвета значения и плейсхолдера

Оба цвета читаются с запасным значением, поэтому достаточно задать их на корне. Плейсхолдер должен заметно отличаться от выбранного значения.

<!-- example: select/value-and-placeholder-color-override.tsx -->
```tsx
import type { CSSProperties } from 'react';
import {
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export default function ValueAndPlaceholderColorOverride() {
  return (
    <Select
      style={{
        '--select-value-color': 'var(--color-primary-700)',
        '--select-placeholder-color': 'var(--label-secondary)',
        width: 200,
      } as CSSProperties}
    >
      <SelectCombobox aria-label='Status'>
        <SelectValue placeholder='Any status' />
        <SelectIcon><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox>
        <SelectOption value='open'>Open</SelectOption>
        <SelectOption value='in-progress'>In progress</SelectOption>
        <SelectOption value='done'>Done</SelectOption>
      </SelectListbox>
    </Select>
  );
}
```
<!-- /example -->

### Переопределение иконки и списка

Задайте `--select-icon-color` и `--select-listbox-br-ratio` на корне, чтобы изменить все части, или на самих `SelectIcon` и `SelectListbox`, чтобы переопределить только их.

<!-- example: select/icon-and-listbox-override.tsx -->
```tsx
import type { CSSProperties } from 'react';
import {
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';

export default function IconAndListboxOverride() {
  return (
    <Select defaultValue='week' style={{ width: 200 }}>
      <SelectCombobox aria-label='Date range'>
        <SelectValue />
        <SelectIcon style={{ '--select-icon-color': 'var(--color-primary-600)' } as CSSProperties}><ChevronDownIcon /></SelectIcon>
      </SelectCombobox>
      <SelectListbox style={{ '--select-listbox-br-ratio': 0.5 } as CSSProperties}>
        <SelectOption value='today'>Today</SelectOption>
        <SelectOption value='week'>Last 7 days</SelectOption>
        <SelectOption value='month'>Last 30 days</SelectOption>
        <SelectOption value='quarter'>This quarter</SelectOption>
      </SelectListbox>
    </Select>
  );
}
```
<!-- /example -->

## Что не переопределять

- не полагайтесь на внутренние коэффициенты как на стабильный публичный API, не задокументировав их в дизайн-системе
- не переопределяйте стили так, что ломается видимость фокуса
- не делайте плейсхолдер и выбранный текст визуально неразличимыми
- не меняйте высоту и радиус независимо, не проверив согласованность триггера и списка
