# TextField: стилизация

## Обзор

Стили `TextField` разделены между обёрткой и инпутом. Корень управляет высотой контейнера и состоянием поверхности, а `TextFieldInput` — отступами, типографикой и стилем плейсхолдера.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--input-size` | обёртка и дочерние элементы | общая высота поля |
| `--input-padding-inline` | `TextFieldInput` | горизонтальный отступ текста |
| `--input-font-size` | `TextFieldInput` | размер шрифта |
| `--input-line-height` | `TextFieldInput` | высота строки |
| `--button-size`, `--button-padding-inline`, `--button-font-size`, `--button-line-height` | кнопки внутри | свойства размера [Button](../button/styling.md) из значений `--input-*`; кнопка со своим `size` задаёт свои |
| `--input-icon-size` | иконки, размер которых задаёт поле, например `ComboboxIcon` | размер иконки |
| `--input-br-ratio` | обёртка | коэффициент скругления |
| `--fills-tertiary` | обёртка | поверхность поля по умолчанию |
| `--fills-tertiary-strong` | обёртка | поверхность при наведении |
| `--color-primary-500` | обёртка | контур фокуса |
| `--color-error` | обёртка | контур ошибки |
| `--disabled-opacity` | обёртка | непрозрачность отключённого поля; внутри обёртка задаёт её равной `1`, поэтому отключённая часть, например кнопка-переключатель, не приглушается дважды |

## Переменные частей

### Корень

У обёртки есть `data-size`, и по размеру она задаёт `--input-size`, `--input-padding-inline`, `--input-font-size`, `--input-line-height` и `--input-icon-size`, а из них — свойства размера `--button-*`; части внутри их наследуют. Она применяет состояния поверхности, фокуса, ошибки и отключённости.

### Инпут

`TextFieldInput` наследует скругление обёртки, берёт отступы, размер шрифта и высоту строки из унаследованных переменных (вне `TextField` — значения `md`) и использует текстовые токены для цвета текста и плейсхолдера.

## Взаимодействие состояний и вариантов

- размер задаёт `--input-size` и переменные типографики инпута
- наведение на обёртку управляется через `:has(input:hover)`
- фокус управляется через `:has(input:focus-visible)`
- ошибка управляется через `:has(input:is([aria-invalid='true'], :user-invalid, [data-user-edited]:invalid))`
- отключённое состояние управляется через `:has(input:disabled)`

## Примеры

### Размеры поля

Каждый `size` задаёт `--input-size` и переменные типографики инпута. Подбирайте тот же размер соседней `Button`, чтобы строка выровнялась.

<!-- example: text-field/field-sizes.tsx -->
```tsx
import { Button, TextField, TextFieldInput } from '@vega-ui/react';

const SIZES = ['sm', 'md', 'lg'] as const;

export default function FieldSizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <TextField size={size} style={{ flex: 1 }}>
            <TextFieldInput aria-label={`Coupon code, size ${size}`} placeholder={`Coupon code (${size})`} />
          </TextField>
          <Button size={size} variant='secondary' appearance='ghost'>Apply</Button>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Чего не переопределять

- не нарушайте соотношение высоты обёртки и инпута
- не задавайте отключённому полю `--disabled-opacity: 1`, чтобы оно не выглядело интерактивным
- не добавляйте элементы префикса или суффикса, не проверив фокус и отступы
