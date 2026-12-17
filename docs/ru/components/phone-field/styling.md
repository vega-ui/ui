# PhoneField: стилизация

## Обзор

Стили `PhoneField` распределены между полем ввода и вложенным семейством выбора страны. Большая часть визуального поведения приходит из общих токенов полей и модели стилизации вложенного select.

## Публичные CSS-переменные

Текущая реализация открывает очень мало явных переменных `--phone-field-*`. Большинство точек стилизации приходит из общих токенов полей и вложенных частей select.

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| общие токены полей | `PhoneFieldInput` | размер поля и стили текста |
| токены отступов | части select | раскладка триггера и вариантов |

## Переменные на уровне частей

### Поле ввода

Поле ввода следует общей модели стилизации полей, как и другие элементы ввода текста.

### Семейство select

Выбор страны собирается из обычных частей [Select](../select/styling.md), поэтому `SelectCombobox`, `SelectListbox` и `SelectOption` стилизуются так же, как в `Select`. `PhoneFieldSelect` задаёт `--select-combobox-gap: var(--spacing-6)`, чтобы код стоял близко к иконке на любом размере. Без собственного `size` он следует за полем: задаёт `--select-size`, `--select-font-size`, `--select-line-height`, `--select-icon-size` и размерные переменные `--option-*` из переменных `--input-*` поля, а `size` на `PhoneFieldSelect` их переопределяет. Если в опции рядом с флагом или названием стоит телефонный код, задайте отступы сами, например `style={{ justifyContent: 'space-between', gap: 'var(--spacing-6)' }}` на `SelectOption`.

## Взаимодействие состояний и вариантов

- `strictMask` меняет скорее поведение, чем стили
- вид ошибки (`aria-invalid='true'`, `:user-invalid` или `[data-user-edited]:invalid` на `PhoneFieldInput`) и `disabled` должны соответствовать общей семантике полей
- собственный рендер выбранной страны влияет на плотность и выравнивание

`PhoneField` сам записывает текст `PhoneFieldInput`, а Chromium и WebKit не считают такой текст правкой пользователя, поэтому после такой правки input не подходит под `:user-invalid`. Номер, слишком короткий или слишком длинный для своей страны, сам подходит под `:invalid`. В своём CSS используйте `:user-invalid` вместе с `[data-user-edited]:invalid`:

```css
.contact-phone:has(input:is(:user-invalid, [data-user-edited]:invalid)) label {
  color: var(--color-error);
}
```

## Примеры

### Настройка поля на уровне темы

У поля нет переменных `--phone-field-*`, поэтому класс темы перенастраивает общие токены полей для всего, что внутри него.

<!-- example: phone-field/theme-level-field-tuning.css -->
```css
.brand-theme {
  --fills-tertiary: color-mix(in oklch, var(--color-blue-accent-500) 6%, transparent);
  --focus-color: var(--color-blue-accent-400);
}
```
<!-- /example -->

### Заглушка выбора страны и своя иконка

Пока страна не выбрана, триггер показывает `placeholder` из `SelectValue`, а `SelectIcon` показывает иконку из своих дочерних элементов.

<!-- example: phone-field/select-placeholder-and-custom-icon.tsx -->
```tsx
import {
  Label,
  PhoneField,
  PhoneFieldInput,
  PhoneFieldSelect,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
} from '@vega-ui/react';
import { ChevronsUpDownIcon } from '@vega-ui/icons';
import { useId } from 'react';

export default function SelectPlaceholderAndCustomIcon() {
  const id = useId();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 320 }}>
      <Label htmlFor={id}>Phone number</Label>
      <PhoneField>
        <PhoneFieldSelect>
          <SelectHiddenSelect name='country' />
          <SelectCombobox aria-label='Country'>
            <SelectValue placeholder='Code' />
            <SelectIcon>
              <ChevronsUpDownIcon />
            </SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            <SelectOption value='ES'>ES</SelectOption>
            <SelectOption value='IT'>IT</SelectOption>
            <SelectOption value='PT'>PT</SelectOption>
          </SelectListbox>
        </PhoneFieldSelect>
        <PhoneFieldInput name='phone' id={id} autoComplete='tel' />
      </PhoneField>
    </div>
  );
}
```
<!-- /example -->

## Что не переопределять

- не рассчитывайте на недокументированные переменные `--phone-field-*`
- не стилизуйте вложенный select отдельно от поля ввода настолько агрессивно, что элемент перестаёт восприниматься как одно поле
