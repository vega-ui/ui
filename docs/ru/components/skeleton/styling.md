# Skeleton: стилизация

## Обзор

Во время загрузки `Skeleton` превращает элемент в ровную заливку: текст становится прозрачным, дочерние элементы скрываются через `visibility: hidden`, а рамки, тени, фоновые изображения и события указателя убираются. Заливка пульсирует между полной и пониженной непрозрачностью.

## Публичные CSS-переменные

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `--skeleton-color` | корень | заливка, по умолчанию `--fills-primary` |
| `--skeleton-pulse-opacity` | корень | непрозрачность, к которой пульсирует заливка, по умолчанию `0.42` |
| `--skeleton-radius` | корень | радиус скругления заглушки, по умолчанию `--radius-1` |

## Переменные частей

### Корень

Пока задан `data-loading`, корень:

- читает `--skeleton-color`, `--skeleton-pulse-opacity` и `--skeleton-radius`, а значения по умолчанию подставляет только если они не заданы, поэтому задавайте их на `Skeleton`, через класс или на родителе, чтобы перекрасить все заглушки внутри
- использует `box-decoration-break: clone`, поэтому у перенесённого текста своя полоса на каждой строке
- становится `inline-block`, если пуст, чтобы работали `width` и `height`
- проявляется с задержкой 300 мс и пульсирует раз в секунду; при `prefers-reduced-motion` остаётся только проявление

## Взаимодействие состояний и вариантов

- С `loading={false}` ни один из этих стилей не применяется, и элемент выглядит в точности как содержимое.
- С `asChild` стили применяются к дочернему элементу: заглушка сохраняет его размер и заменяет его скругление на `--skeleton-radius`.

## Примеры

### Цвета и скругление

Задавайте переменные на `Skeleton`, через класс или на родителе. `--skeleton-radius: 50%` делает круг для аватара.

<!-- example: skeleton/custom-colors.tsx -->
```tsx
import { Skeleton, Text } from '@vega-ui/react';
import type { CSSProperties } from 'react';

const softer = {
  width: 200,
  height: 16,
  '--skeleton-color': 'var(--fills-secondary)',
  '--skeleton-pulse-opacity': 0.5,
} as CSSProperties;

const pill = {
  width: 120,
  height: 24,
  '--skeleton-radius': 'var(--radius-8)',
} as CSSProperties;

const circle = {
  width: 40,
  height: 40,
  '--skeleton-radius': '50%',
} as CSSProperties;

export default function CustomColors() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 'var(--spacing-8) var(--spacing-10)' }}>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Default</Text>
      <Skeleton style={{ width: 200, height: 16 }} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Softer</Text>
      <Skeleton style={softer} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Pill</Text>
      <Skeleton style={pill} />
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>Circle</Text>
      <Skeleton style={circle} />
    </div>
  );
}
```
<!-- /example -->

## Не переопределяйте

- `visibility` дочерних элементов — иначе настоящие контролы проступят сквозь заливку
- `inert` или `aria-hidden` — они не пускают к содержимому заглушки клавиатуру и скринридеры
- задержку анимации до нуля — вернётся мигание при быстрой загрузке
