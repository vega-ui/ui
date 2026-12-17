# HelperText: стилизация

## Обзор

`HelperText` использует общую текстовую систему с небольшим локальным контрактом цвета.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--label-tertiary` | корень по умолчанию | нейтральный цвет вспомогательного текста |
| `--color-error` | корень в состоянии ошибки | тон валидации или неблагоприятного исхода |
| `--text-caption-*`, `--text-body-sm-*`, `--text-body-*` | корень, по `data-size` | значения стилей текста |

## Переменные уровня частей

### Корень

Корень задаёт `display: inline-block`, выводит `size` в `data-size` и меняет цвет в зависимости от `data-invalid`.

## Взаимодействие состояний и вариантов

- обычное состояние использует `--label-tertiary`
- `invalid` использует `--color-error`
- размер шрифта, высота строки, начертание и межбуквенный интервал берутся из токенов стиля текста, который выбирает `size`: `caption`, `body-sm` или `body`, в правиле с нулевой специфичностью, которое переопределит любой класс

## Примеры

### Размеры и тон ошибки

`size` сопоставляется со шкалой текста (`sm`, `md`, `lg`); `invalid` меняет цвет с `--label-tertiary` на `--color-error` при любом размере.

<!-- example: helper-text/helper-text-sizes.tsx -->
```tsx
import { HelperText } from '@vega-ui/react';

const SIZES = ['sm', 'md', 'lg'] as const;

export default function HelperTextSizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)' }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: 'grid', gap: 'var(--spacing-1)' }}>
          <HelperText size={size}>Hint, {size}: shown to all members of the workspace.</HelperText>
          <HelperText size={size} invalid>Error, {size}: this name is already in use.</HelperText>
        </div>
      ))}
    </div>
  );
}
```
<!-- /example -->

## Что не переопределять

- не делайте цвета вспомогательного текста и основной подписи неразличимыми
- не используйте красный цвет ошибки для нейтральных подсказок по умолчанию
