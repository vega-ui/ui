# Label: стилизация

## Обзор

У `Label` минимальный локальный контракт стилей. Его `size` выбирает стиль текста темы: `label` для `sm`, `label-lg` для `md` и `lg`. Сам он добавляет только `display: inline-block`.

## Публичные CSS-переменные

Собственных публичных локальных переменных `--label-*` у `Label` нет.

Компонент наследует модель токенов `Text`, в том числе:

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--font-family` | основа `Text` | базовое семейство шрифтов подписи |
| `--text-color` | унаследованный цвет текста | читаемый цвет подписи |
| `--text-label-*`, `--text-label-lg-*` | `[data-text-style]` | значения стилей подписи |

## Переменные частей

### Корень

Сам `Label` задаёт только `display: inline-block`. Типографика берётся из его стиля текста.

## Взаимодействие состояний и вариантов

- `size` выводится в `data-text-style`
- отдельных стилей для отключённого состояния или ошибки на корне подписи нет
- вид отключённого состояния обычно задаёт окружающая раскладка или связанный элемент управления

## Примеры

### Размеры

`size` сопоставляется со стилями подписи: `sm`, `md` и `lg` подходят к полям тех же размеров.

<!-- example: label/label-sizes.tsx -->
```tsx
import { Label, TextField, TextFieldInput } from '@vega-ui/react';
import { useId } from 'react';

const SIZES = ['sm', 'md', 'lg'] as const;

export default function LabelSizes() {
  const id = useId();

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-8)', width: '100%' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'grid', gap: 'var(--spacing-3)' }}>
          <Label htmlFor={`${id}-${size}`} size={size}>Project name ({size})</Label>
          <TextField size={size}>
            <TextFieldInput id={`${id}-${size}`} />
          </TextField>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- семантику нативного элемента подписи
- стили подписей, из-за которых они становятся неотличимы от вспомогательного текста
